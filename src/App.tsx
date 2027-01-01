import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ActiveNoteVisual,
  HandMode,
  KeyboardRange,
  LoopRange,
  MetronomeConfig,
  PianoTimbre,
  PresetId,
  Score,
  ScoreNote,
  StageLayout,
  TechniqueCard,
} from './types/music';
import { VISUAL_PRESETS } from './themes/presets';
import { BUILTIN_SCORES, isCompiledScore, loadCompiledScoreNotes } from './data/scoreLibrary';
import { parseDesktopFilePayload } from './data/scoreParsers';
import { pianoEngine } from './audio/pianoEngine';
import { startAudioTimer } from './audio/workerTimer';
import { connectWebMidi, MidiConnectionState } from './midi/webMidi';
import {
  COMPUTER_KEY_TO_SEMITONE_OFFSET,
  getBeatsPerMeasure,
} from './utils/musicTheory';
import { liveVisualBus } from './utils/liveVisualBus';
import { usePracticeStorage } from './hooks/usePracticeStorage';
import { HeaderBar } from './components/HeaderBar';
import { SheetMusicView } from './components/SheetMusicView';
import { FallingNotesCanvas } from './components/FallingNotesCanvas';
import { VirtualPiano } from './components/VirtualPiano';
import { TransportDock } from './components/TransportDock';
import { ScoreBeautifierPanel } from './components/ScoreBeautifierPanel';
import { ScoreLibraryModal } from './components/ScoreLibraryModal';
import { LabTab, PracticeLabDrawer } from './components/PracticeLabDrawer';
import { TechniqueGuideModal } from './components/TechniqueGuideModal';

export default function App() {
  const storage = usePracticeStorage();
  const {
    setBeautifier,
    addCustomScore,
    toggleFavorite,
    recordPracticeNote,
    recordWaitModeResult,
    recordRecentScore,
    addPracticeSeconds,
  } = storage;
  const preset = VISUAL_PRESETS[storage.beautifier.presetId] ?? VISUAL_PRESETS.parchment;

  const allScores = useMemo(
    () => [...storage.customScores, ...BUILTIN_SCORES],
    [storage.customScores]
  );

  // Active score & lazy-loaded full-length note cache
  const [activeScoreId, setActiveScoreId] = useState<string>(BUILTIN_SCORES[0].id);
  const [loadedNotesMap, setLoadedNotesMap] = useState<Record<string, ScoreNote[]>>({});

  const baseScore: Score = useMemo(
    () => allScores.find((s) => s.id === activeScoreId) ?? BUILTIN_SCORES[0],
    [allScores, activeScoreId]
  );

  useEffect(() => {
    let cancelled = false;
    if (!isCompiledScore(baseScore.id) || loadedNotesMap[baseScore.id]) return;
    void loadCompiledScoreNotes(baseScore.id).then((notes) => {
      if (cancelled) return;
      setLoadedNotesMap((prev) => ({ ...prev, [baseScore.id]: notes }));
    });
    return () => {
      cancelled = true;
    };
  }, [baseScore.id, loadedNotesMap]);

  const score: Score = useMemo(() => {
    if (isCompiledScore(baseScore.id)) {
      return {
        ...baseScore,
        notes: loadedNotesMap[baseScore.id] ?? [],
      };
    }
    return baseScore;
  }, [baseScore, loadedNotesMap]);

  const [isPlaying, setIsPlaying] = useState(false);
  const [waitMode, setWaitMode] = useState(false);
  const [currentBeat, setCurrentBeat] = useState(0);
  const [tempoPct, setTempoPct] = useState(100);
  const [handMode, setHandMode] = useState<HandMode>('both');
  const [timbre, setTimbre] = useState<PianoTimbre>('concert-grand');
  const [keyboardRange, setKeyboardRange] = useState<KeyboardRange>('61');
  const [stageLayout, setStageLayout] = useState<StageLayout>('split');
  const [showKeyHints, setShowKeyHints] = useState(true);
  const [sustainActive, setSustainActive] = useState(false);
  const [baseOctaveMidi, setBaseOctaveMidi] = useState(60); // C4

  // Sidebars & Modals
  const [activePanel, setActivePanel] = useState<'none' | 'beautifier' | 'lab'>('none');
  const [labTab, setLabTab] = useState<LabTab>('metronome');
  const [showLibrary, setShowLibrary] = useState(
    () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('open') === 'library'
  );
  const [showTechniques, setShowTechniques] = useState(false);
  const [scalePresetIntent, setScalePresetIntent] = useState<{ root: number; patternId: string }>({
    root: 0,
    patternId: 'major-scale',
  });

  // Deliberate Practice A-B Loop
  const beatsPerMeasure = getBeatsPerMeasure(score.timeSignature);
  const totalMeasures = Math.max(1, Math.ceil(score.totalBeats / beatsPerMeasure));
  const [loopRange, setLoopRange] = useState<LoopRange>({
    enabled: false,
    startMeasure: 1,
    endMeasure: Math.min(4, totalMeasures),
    tempoPyramid: false,
    pyramidStartPct: 65,
    pyramidTargetPct: 100,
    pyramidStepPct: 5,
    completedLoops: 0,
  });

  // Smart Subdivision Metronome
  const [metronome, setMetronome] = useState<MetronomeConfig>({
    enabled: false,
    bpm: score.bpm,
    beatsPerBar: score.timeSignature[0],
    subdivision: 1,
    volume: 0.55,
  });
  const [metronomeStep, setMetronomeStep] = useState(0);

  // User-pressed live keys (auto-playback notes flow out-of-band via liveVisualBus -> 0 App renders!)
  const [userPressedNotes, setUserPressedNotes] = useState<Map<number, ActiveNoteVisual>>(new Map());
  const [scaleHintNotes, setScaleHintNotes] = useState<Map<number, { finger?: number; isRoot?: boolean }>>(
    new Map()
  );

  // Sight-reading & Wait-mode user input bridge
  const [lastPlayedUserMidi, setLastPlayedUserMidi] = useState<{ midi: number; seq: number } | null>(null);
  const userSeqRef = useRef(0);
  const userVoiceKeysRef = useRef<Map<number, string>>(new Map());
  const [midiState, setMidiState] = useState<MidiConnectionState>({
    supported: false,
    connected: false,
    deviceNames: [],
  });

  // Sequencer internal refs (hardware-clock lookahead + zero React jitter)
  const beatRef = useRef(0);
  const triggeredNoteIdsRef = useRef<Set<string>>(new Set());
  const waitSatisfiedMidisRef = useRef<Set<number>>(new Set());
  const waitTargetClusterBeatRef = useRef<number | null>(null);
  const [waitingNoteIds, setWaitingNoteIds] = useState<Set<string>>(new Set());
  const [guideNotes, setGuideNotes] = useState<Map<number, { finger?: number; hand: 'right' | 'left' }>>(
    new Map()
  );
  const scaleDemoTimersRef = useRef<number[]>([]);

  // Sort score notes chronologically once per score
  const sortedNotes = useMemo(
    () => [...score.notes].sort((a, b) => a.startBeat - b.startBeat || a.midi - b.midi),
    [score.notes]
  );

  // Fast binary search helper: first index where notes[i].startBeat >= targetBeat
  const findFirstNoteIndex = useCallback(
    (targetBeat: number) => {
      let lo = 0;
      let hi = sortedNotes.length;
      while (lo < hi) {
        const mid = (lo + hi) >>> 1;
        if (sortedNotes[mid].startBeat < targetBeat) lo = mid + 1;
        else hi = mid;
      }
      return lo;
    },
    [sortedNotes]
  );

  // Determine which notes are auto-played vs user-practiced based on HandMode
  const shouldAutoPlayNote = useCallback(
    (note: ScoreNote) => {
      if (handMode === 'both') return true;
      if (handMode === 'right') return note.hand === 'right';
      if (handMode === 'left') return note.hand === 'left';
      if (handMode === 'accompany-lh') return note.hand === 'left';
      if (handMode === 'accompany-rh') return note.hand === 'right';
      return true;
    },
    [handMode]
  );

  const shouldWaitForNote = useCallback(
    (note: ScoreNote) => {
      if (handMode === 'both') return true;
      if (handMode === 'right' || handMode === 'accompany-lh') return note.hand === 'right';
      if (handMode === 'left' || handMode === 'accompany-rh') return note.hand === 'left';
      return true;
    },
    [handMode]
  );

  // Reset playback state cleanly when switching scores
  const handleSelectScore = useCallback(
    (nextScore: Score) => {
      pianoEngine.stopAll();
      setIsPlaying(false);
      setWaitMode(false);
      setActiveScoreId(nextScore.id);
      beatRef.current = 0;
      setCurrentBeat(0);
      triggeredNoteIdsRef.current.clear();
      liveVisualBus.clear();
      setWaitingNoteIds(new Set());
      setGuideNotes(new Map());
      setTempoPct(100);
      const barBeats = getBeatsPerMeasure(nextScore.timeSignature);
      const bars = Math.max(1, Math.ceil(nextScore.totalBeats / barBeats));
      setLoopRange((prev) => ({
        ...prev,
        enabled: false,
        startMeasure: 1,
        endMeasure: Math.min(4, bars),
        completedLoops: 0,
      }));
      setMetronome((prev) => ({
        ...prev,
        bpm: nextScore.bpm,
        beatsPerBar: nextScore.timeSignature[0],
      }));
      recordRecentScore(nextScore.id);
    },
    [recordRecentScore]
  );

  // Seek to a specific beat (seamlessly repositions AudioWorklet if currently playing!)
  const [seekNonce, setSeekNonce] = useState(0);
  const handleSeekBeat = useCallback((beat: number) => {
    const clamped = Math.max(0, Math.min(score.totalBeats, beat));
    pianoEngine.stopAll();
    beatRef.current = clamped;
    setCurrentBeat(clamped);
    // Mark all notes strictly before clamped beat as already triggered
    const triggered = new Set<string>();
    for (const n of sortedNotes) {
      if (n.startBeat < clamped - 0.01) triggered.add(n.id);
    }
    triggeredNoteIdsRef.current = triggered;
    waitSatisfiedMidisRef.current.clear();
    waitTargetClusterBeatRef.current = null;
    liveVisualBus.clear();
    setSeekNonce((n) => n + 1);
  }, [score.totalBeats, sortedNotes]);

  const handleRestart = useCallback(() => {
    const startBeat = loopRange.enabled ? (loopRange.startMeasure - 1) * beatsPerMeasure : 0;
    handleSeekBeat(startBeat);
  }, [loopRange.enabled, loopRange.startMeasure, beatsPerMeasure, handleSeekBeat]);

  // Helper: find next required note cluster for Wait Mode at or after `beat`
  const findWaitCluster = useCallback(
    (fromBeat: number) => {
      const pending = sortedNotes.filter(
        (n) => !triggeredNoteIdsRef.current.has(n.id) && shouldWaitForNote(n) && n.startBeat >= fromBeat - 0.08
      );
      if (pending.length === 0) return null;
      const firstBeat = pending[0].startBeat;
      const cluster = pending.filter((n) => Math.abs(n.startBeat - firstBeat) < 0.04);
      return { beat: firstBeat, notes: cluster };
    },
    [sortedNotes, shouldWaitForNote]
  );

  // Trigger a single score note immediately or at a precise Web Audio hardware timestamp
  // Note: MIDI CC64 sustain pedal resonance is baked into `note.soundDurationBeats`, eliminating all setTimeout pedal cutoffs!
  const triggerScoreNote = useCallback(
    (note: ScoreNote, effBpm: number, isGuideAccompaniment = false, audioStartTime?: number) => {
      const secPerBeat = 60 / effBpm;
      const acousticBeats = note.soundDurationBeats ?? note.durationBeats;
      const durSec = Math.max(0.08, acousticBeats * secPerBeat * 0.96);

      pianoEngine.playNoteAt(
        note.midi,
        (note.velocity ?? 0.74) * (isGuideAccompaniment ? 0.85 : 1),
        audioStartTime,
        durSec,
        `auto-${note.id}`
      );
    },
    []
  );

  // User plays a key (via virtual piano click/drag, computer keyboard, or Web MIDI)
  const handleUserNoteOn = useCallback(
    (midi: number, velocity = 0.76) => {
      const voiceKey = pianoEngine.playNote(midi, velocity, undefined, `user-${midi}`);
      userVoiceKeysRef.current.set(midi, voiceKey);
      recordPracticeNote();

      const now = performance.now();
      setUserPressedNotes((prev) => {
        const next = new Map(prev);
        next.set(midi, { midi, source: 'user', velocity, startedAt: now });
        return next;
      });

      setLastPlayedUserMidi({ midi, seq: ++userSeqRef.current });

      // Interactive Wait Mode evaluation!
      if (waitMode) {
        const cluster = findWaitCluster(beatRef.current);
        if (cluster) {
          const requiredMidis = new Set(cluster.notes.map((n) => n.midi));
          if (requiredMidis.has(midi)) {
            waitSatisfiedMidisRef.current.add(midi);
            recordWaitModeResult(true);

            // Check if all notes in this chord cluster have been hit
            const allHit = Array.from(requiredMidis).every((m) => waitSatisfiedMidisRef.current.has(m));
            if (allHit) {
              // Also sound any simultaneous accompaniment-hand notes at this beat!
              const effBpm = (score.bpm * tempoPct) / 100;
              for (const n of sortedNotes) {
                if (
                  !triggeredNoteIdsRef.current.has(n.id) &&
                  Math.abs(n.startBeat - cluster.beat) < 0.04
                ) {
                  triggeredNoteIdsRef.current.add(n.id);
                  if (!shouldWaitForNote(n) && shouldAutoPlayNote(n)) {
                    triggerScoreNote(n, effBpm, true);
                  }
                }
              }
              waitSatisfiedMidisRef.current.clear();
              // Advance beat slightly past cluster so next cluster highlights smoothly
              const nextCluster = findWaitCluster(cluster.beat + 0.05);
              if (nextCluster) {
                beatRef.current = nextCluster.beat;
                setCurrentBeat(nextCluster.beat);
              } else if (loopRange.enabled) {
                const loopStart = (loopRange.startMeasure - 1) * beatsPerMeasure;
                handleSeekBeat(loopStart);
              } else {
                beatRef.current = score.totalBeats;
                setCurrentBeat(score.totalBeats);
              }
            }
          } else {
            recordWaitModeResult(false);
          }
        }
      }
    },
    [
      waitMode,
      findWaitCluster,
      score.bpm,
      score.totalBeats,
      tempoPct,
      sortedNotes,
      shouldWaitForNote,
      shouldAutoPlayNote,
      triggerScoreNote,
      loopRange.enabled,
      loopRange.startMeasure,
      beatsPerMeasure,
      handleSeekBeat,
      recordPracticeNote,
      recordWaitModeResult,
    ]
  );

  const handleUserNoteOff = useCallback((midi: number) => {
    const key = userVoiceKeysRef.current.get(midi);
    if (key) {
      pianoEngine.releaseNote(key);
      userVoiceKeysRef.current.delete(midi);
    }
    setUserPressedNotes((prev) => {
      if (!prev.has(midi)) return prev;
      const next = new Map(prev);
      next.delete(midi);
      return next;
    });
  }, []);

  // Update Wait-Mode highlighted guide notes on sheet + keyboard whenever beat or waitMode changes
  useEffect(() => {
    if (!waitMode) {
      setWaitingNoteIds(new Set());
      setGuideNotes(new Map());
      waitTargetClusterBeatRef.current = null;
      return;
    }
    const cluster = findWaitCluster(currentBeat);
    if (!cluster) {
      setWaitingNoteIds(new Set());
      setGuideNotes(new Map());
      return;
    }
    if (waitTargetClusterBeatRef.current !== cluster.beat) {
      waitTargetClusterBeatRef.current = cluster.beat;
      waitSatisfiedMidisRef.current.clear();
    }
    const wIds = new Set<string>();
    const gMap = new Map<number, { finger?: number; hand: 'right' | 'left' }>();
    for (const n of cluster.notes) {
      wIds.add(n.id);
      gMap.set(n.midi, { finger: n.finger, hand: n.hand });
    }
    setWaitingNoteIds(wIds);
    setGuideNotes(gMap);
  }, [waitMode, currentBeat, findWaitCluster]);

  // Upload active score notes into the off-thread AudioWorklet sequencer whenever score loads
  useEffect(() => {
    pianoEngine.loadWorkletSequence(sortedNotes, score.totalBeats);
  }, [sortedNotes, score.totalBeats]);

  // Keep fresh playback params in refs so tempo/hand/loop changes update live on the AudioWorklet with ZERO cut!
  const playbackParamsRef = useRef({
    effBpm: (score.bpm * tempoPct) / 100,
    handMode,
    loopRange,
    beatsPerMeasure,
    totalBeats: score.totalBeats,
  });
  playbackParamsRef.current = {
    effBpm: (score.bpm * tempoPct) / 100,
    handMode,
    loopRange,
    beatsPerMeasure,
    totalBeats: score.totalBeats,
  };

  // Push live tempo / handMode / loop changes straight into AudioWorklet mid-bar (zero audio glitch!)
  useEffect(() => {
    if (!isPlaying || waitMode || !pianoEngine.isWorkletActive()) return;
    const loopStartBeat = loopRange.enabled ? (loopRange.startMeasure - 1) * beatsPerMeasure : 0;
    const loopEndBeat = loopRange.enabled
      ? Math.min(score.totalBeats, loopRange.endMeasure * beatsPerMeasure)
      : score.totalBeats;
    pianoEngine.updateWorkletSequenceParams({
      effBpm: (score.bpm * tempoPct) / 100,
      handMode,
      loopEnabled: loopRange.enabled,
      loopStart: loopStartBeat,
      loopEnd: loopEndBeat,
      tempoPyramid: loopRange.tempoPyramid,
    });
  }, [isPlaying, waitMode, score.bpm, tempoPct, handMode, loopRange, beatsPerMeasure, score.totalBeats]);

  // Core Sample-Accurate AudioWorklet Sequencer (primary, 100% off-main-thread!) + Web Worker Fallback
  useEffect(() => {
    if (!isPlaying || waitMode || sortedNotes.length === 0) return;

    const ctx = pianoEngine.ensureContext();
    const useWorklet = pianoEngine.isWorkletActive();
    const p = playbackParamsRef.current;
    const effBpm = p.effBpm;
    const secPerBeat = 60 / effBpm;
    const beatsPerSec = effBpm / 60;

    const loopStartBeat = p.loopRange.enabled ? (p.loopRange.startMeasure - 1) * p.beatsPerMeasure : 0;
    const loopEndBeat = p.loopRange.enabled
      ? Math.min(p.totalBeats, p.loopRange.endMeasure * p.beatsPerMeasure)
      : p.totalBeats;

    let beatOrigin = beatRef.current;
    if (p.loopRange.enabled && (beatOrigin < loopStartBeat - 0.01 || beatOrigin >= loopEndBeat - 0.01)) {
      beatOrigin = loopStartBeat;
      beatRef.current = loopStartBeat;
    }

    let stopped = false;
    let rafId = 0;
    let lastActiveSig = '';
    let visCursor = findFirstNoteIndex(Math.max(0, beatOrigin - 8));

    const scanVisualActiveNotes = (scanBeat: number, nowPerf: number) => {
      const liveHandMode = playbackParamsRef.current.handMode;
      const autoCheck = (note: ScoreNote) => {
        if (liveHandMode === 'both') return true;
        if (liveHandMode === 'right') return note.hand === 'right';
        if (liveHandMode === 'left') return note.hand === 'left';
        if (liveHandMode === 'accompany-lh') return note.hand === 'left';
        if (liveHandMode === 'accompany-rh') return note.hand === 'right';
        return true;
      };

      while (visCursor > 0 && sortedNotes[visCursor - 1].startBeat > scanBeat - 8) {
        visCursor--;
      }
      while (
        visCursor < sortedNotes.length &&
        sortedNotes[visCursor].startBeat + Math.max(0.18, sortedNotes[visCursor].durationBeats) < scanBeat - 0.5
      ) {
        visCursor++;
      }

      const activeIds = new Set<string>();
      const activeMap = new Map<number, ActiveNoteVisual>();
      let sig = '';

      for (let i = visCursor; i < sortedNotes.length; i++) {
        const note = sortedNotes[i];
        if (note.startBeat > scanBeat + 0.02) break;
        const endBeat = note.startBeat + Math.max(0.14, note.durationBeats * 0.92);
        if (scanBeat >= note.startBeat - 0.02 && scanBeat <= endBeat) {
          if (autoCheck(note)) {
            activeIds.add(note.id);
            sig += note.id + ',';
            activeMap.set(note.midi, {
              midi: note.midi,
              source: note.hand === 'right' ? 'auto-rh' : 'auto-lh',
              velocity: note.velocity ?? 0.74,
              finger: note.finger,
              startedAt: nowPerf,
            });
          } else if (liveHandMode === 'accompany-lh' || liveHandMode === 'accompany-rh') {
            activeIds.add(note.id);
            sig += 'g' + note.id + ',';
            activeMap.set(note.midi, {
              midi: note.midi,
              source: 'guide',
              velocity: 0.5,
              finger: note.finger,
              startedAt: nowPerf,
            });
          }
        }
      }

      if (sig !== lastActiveSig) {
        lastActiveSig = sig;
        // Publish out-of-band to VirtualPiano, SheetMusicView SVG pool & WebGL2 -> ZERO App re-renders!
        liveVisualBus.publish(activeMap, activeIds);
      }
    };

    // === PRIMARY MODE: 100% Real-Time AudioWorklet Thread Sequencer (ZERO main-thread audio scheduling!) ===
    if (useWorklet) {
      pianoEngine.setWorkletCallbacks({
        onLoopWrapped: ({ beat, tempoPyramid }) => {
          if (stopped) return;
          beatRef.current = beat;
          visCursor = findFirstNoteIndex(Math.max(0, beat - 8));
          if (tempoPyramid) {
            const lr = playbackParamsRef.current.loopRange;
            setLoopRange((prev) => ({ ...prev, completedLoops: prev.completedLoops + 1 }));
            setTempoPct((prev) => Math.min(lr.pyramidTargetPct, prev + lr.pyramidStepPct));
          }
        },
        onSeqEnded: (endBeat) => {
          if (stopped) return;
          stopped = true;
          beatRef.current = endBeat;
          setCurrentBeat(endBeat);
          setIsPlaying(false);
          liveVisualBus.clear();
        },
      });

      pianoEngine.startWorkletSequence({
        startBeat: beatOrigin,
        effBpm,
        handMode: p.handMode,
        loopEnabled: p.loopRange.enabled,
        loopStart: loopStartBeat,
        loopEnd: loopEndBeat,
        tempoPyramid: p.loopRange.tempoPyramid,
      });

      const workletVisualTick = (nowPerf: number) => {
        if (stopped) return;
        const liveBeat = pianoEngine.getWorkletPlaybackBeat();
        beatRef.current = liveBeat;
        scanVisualActiveNotes(liveBeat, nowPerf);
        rafId = requestAnimationFrame(workletVisualTick);
      };

      rafId = requestAnimationFrame(workletVisualTick);
      return () => {
        stopped = true;
        cancelAnimationFrame(rafId);
        pianoEngine.stopWorkletSequence(true);
        pianoEngine.setWorkletCallbacks({});
      };
    }

    // === FALLBACK MODE (only if AudioWorklet is unavailable): Web Worker 360ms lookahead ===
    let audioOrigin = ctx.currentTime + 0.025;
    let schedIdx = findFirstNoteIndex(Math.max(0, beatOrigin - 0.005));
    while (schedIdx < sortedNotes.length && triggeredNoteIdsRef.current.has(sortedNotes[schedIdx].id)) {
      schedIdx++;
    }

    const LOOKAHEAD_SEC = 0.36;
    const SCHEDULER_INTERVAL_MS = 25;
    let nextLoopTriggered = new Set<string>();
    let nextLoopSchedIdx = findFirstNoteIndex(Math.max(0, loopStartBeat - 0.005));

    const advanceLoopOrigin = (boundaryAudioTime: number) => {
      beatOrigin = loopStartBeat;
      audioOrigin = Math.max(ctx.currentTime + 0.005, boundaryAudioTime);
      beatRef.current = loopStartBeat;
      const triggered = new Set<string>(nextLoopTriggered);
      for (const n of sortedNotes) {
        if (n.startBeat < loopStartBeat - 0.01) triggered.add(n.id);
      }
      triggeredNoteIdsRef.current = triggered;
      schedIdx = nextLoopSchedIdx;
      nextLoopTriggered = new Set<string>();
      nextLoopSchedIdx = findFirstNoteIndex(Math.max(0, loopStartBeat - 0.005));
    };

    const scheduleAhead = () => {
      if (stopped) return;
      const nowAudio = ctx.currentTime;
      const boundaryAudioTime = audioOrigin + (loopEndBeat - beatOrigin) * secPerBeat;
      if (p.loopRange.enabled && !p.loopRange.tempoPyramid && nowAudio >= boundaryAudioTime) {
        advanceLoopOrigin(boundaryAudioTime);
      }
      const horizonAudio = nowAudio + LOOKAHEAD_SEC;
      const horizonBeat = beatOrigin + (horizonAudio - audioOrigin) * beatsPerSec;
      const maxSchedBeat = Math.min(horizonBeat, loopEndBeat - 0.0005);

      while (schedIdx < sortedNotes.length && sortedNotes[schedIdx].startBeat <= maxSchedBeat) {
        const note = sortedNotes[schedIdx];
        schedIdx++;
        if (note.startBeat < loopStartBeat - 0.01) continue;
        if (triggeredNoteIdsRef.current.has(note.id)) continue;
        triggeredNoteIdsRef.current.add(note.id);
        if (shouldAutoPlayNote(note)) {
          const noteAudioTime = audioOrigin + (note.startBeat - beatOrigin) * secPerBeat;
          triggerScoreNote(note, effBpm, false, noteAudioTime);
        }
      }

      if (p.loopRange.enabled && !p.loopRange.tempoPyramid && horizonBeat >= loopEndBeat) {
        const overflowBeats = horizonBeat - loopEndBeat;
        const nextMaxBeat = Math.min(loopStartBeat + overflowBeats, loopEndBeat - 0.0005);
        while (nextLoopSchedIdx < sortedNotes.length && sortedNotes[nextLoopSchedIdx].startBeat <= nextMaxBeat) {
          const note = sortedNotes[nextLoopSchedIdx];
          nextLoopSchedIdx++;
          if (note.startBeat < loopStartBeat - 0.01) continue;
          if (nextLoopTriggered.has(note.id)) continue;
          nextLoopTriggered.add(note.id);
          if (shouldAutoPlayNote(note)) {
            const noteAudioTime = boundaryAudioTime + (note.startBeat - loopStartBeat) * secPerBeat;
            triggerScoreNote(note, effBpm, false, noteAudioTime);
          }
        }
      }
    };

    scheduleAhead();
    const stopSchedTimer = startAudioTimer(scheduleAhead, SCHEDULER_INTERVAL_MS);

    const visualTick = (nowPerf: number) => {
      if (stopped) return;
      const nowAudio = ctx.currentTime;
      const liveBeat = Math.max(0, beatOrigin + (nowAudio - audioOrigin) * beatsPerSec);

      if (liveBeat >= loopEndBeat) {
        if (p.loopRange.enabled) {
          const boundaryAudioTime = audioOrigin + (loopEndBeat - beatOrigin) * secPerBeat;
          if (p.loopRange.tempoPyramid) {
            beatOrigin = loopStartBeat;
            audioOrigin = Math.max(nowAudio + 0.01, boundaryAudioTime);
            beatRef.current = loopStartBeat;
            setCurrentBeat(loopStartBeat);
            const triggered = new Set<string>();
            for (const n of sortedNotes) {
              if (n.startBeat < loopStartBeat - 0.01) triggered.add(n.id);
            }
            triggeredNoteIdsRef.current = triggered;
            setLoopRange((prev) => ({ ...prev, completedLoops: prev.completedLoops + 1 }));
            setTempoPct((prev) => Math.min(p.loopRange.pyramidTargetPct, prev + p.loopRange.pyramidStepPct));
            return;
          }
          advanceLoopOrigin(boundaryAudioTime);
          visCursor = findFirstNoteIndex(Math.max(0, loopStartBeat - 8));
        } else {
          stopped = true;
          beatRef.current = p.totalBeats;
          setCurrentBeat(p.totalBeats);
          setIsPlaying(false);
          liveVisualBus.clear();
          return;
        }
      } else {
        beatRef.current = liveBeat;
      }

      scanVisualActiveNotes(beatRef.current, nowPerf);
      rafId = requestAnimationFrame(visualTick);
    };

    rafId = requestAnimationFrame(visualTick);
    return () => {
      stopped = true;
      stopSchedTimer();
      cancelAnimationFrame(rafId);
    };
  }, [
    isPlaying,
    waitMode,
    sortedNotes,
    findFirstNoteIndex,
    shouldAutoPlayNote,
    triggerScoreNote,
    seekNonce,
  ]);

  // Independent Hardware-Clock Lookahead Subdivision Metronome
  useEffect(() => {
    if (!metronome.enabled) return;
    const ctx = pianoEngine.ensureContext();
    const subIntervalSec = Math.max(0.07, 60 / metronome.bpm / metronome.subdivision);
    const totalStepsPerBar = metronome.beatsPerBar * metronome.subdivision;
    let step = 0;
    let nextClickAudioTime = ctx.currentTime + 0.03;

    const tickScheduler = () => {
      const horizon = ctx.currentTime + 0.24;
      while (nextClickAudioTime < horizon) {
        const posInBar = step % totalStepsPerBar;
        const isDownbeat = posInBar === 0;
        const isMainBeat = posInBar % metronome.subdivision === 0;
        pianoEngine.playMetronomeClickAt(
          isDownbeat ? 'downbeat' : isMainBeat ? 'beat' : 'subdivision',
          metronome.volume,
          nextClickAudioTime
        );
        const uiStep = step;
        const delayMs = Math.max(0, (nextClickAudioTime - ctx.currentTime) * 1000);
        window.setTimeout(() => setMetronomeStep(uiStep), delayMs);
        step++;
        nextClickAudioTime += subIntervalSec;
      }
    };

    tickScheduler();
    return startAudioTimer(tickScheduler, 25);
  }, [metronome.enabled, metronome.bpm, metronome.beatsPerBar, metronome.subdivision, metronome.volume]);

  // Stable refs for live user note callbacks so global keyboard & Web MIDI never detach/re-enumerate!
  const userNoteOnRef = useRef(handleUserNoteOn);
  const userNoteOffRef = useRef(handleUserNoteOff);
  userNoteOnRef.current = handleUserNoteOn;
  userNoteOffRef.current = handleUserNoteOff;

  // Computer Keyboard Piano Controller (Z-M / Q-P + Spacebar Sustain + Octave Shift)
  useEffect(() => {
    const heldKeys = new Set<string>();

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.code === 'Space') {
        e.preventDefault();
        if (!e.repeat) {
          pianoEngine.setSustain(true);
          setSustainActive(true);
        }
        return;
      }

      if (e.key === '[') {
        setBaseOctaveMidi((m) => Math.max(36, m - 12));
        return;
      }
      if (e.key === ']') {
        setBaseOctaveMidi((m) => Math.min(72, m + 12));
        return;
      }

      const lower = e.key.toLowerCase();
      if (lower in COMPUTER_KEY_TO_SEMITONE_OFFSET && !heldKeys.has(lower)) {
        e.preventDefault();
        heldKeys.add(lower);
        const midi = baseOctaveMidi + COMPUTER_KEY_TO_SEMITONE_OFFSET[lower];
        if (midi >= 21 && midi <= 108) {
          userNoteOnRef.current(midi, 0.78);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        pianoEngine.setSustain(false);
        setSustainActive(false);
        return;
      }
      const lower = e.key.toLowerCase();
      if (lower in COMPUTER_KEY_TO_SEMITONE_OFFSET && heldKeys.has(lower)) {
        heldKeys.delete(lower);
        const midi = baseOctaveMidi + COMPUTER_KEY_TO_SEMITONE_OFFSET[lower];
        userNoteOffRef.current(midi);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [baseOctaveMidi]);

  // Connect Web MIDI API ONCE on mount (NEVER re-enumerate MIDI devices on note changes!)
  useEffect(() => {
    let cleanup = () => {};
    void connectWebMidi({
      onNoteOn: (midi, vel) => userNoteOnRef.current(midi, vel),
      onNoteOff: (midi) => userNoteOffRef.current(midi),
      onSustainChange: (active) => {
        pianoEngine.setSustain(active);
        setSustainActive(active);
      },
      onStateChange: (state) => setMidiState(state),
    }).then((fn) => {
      cleanup = fn;
    });
    return () => cleanup();
  }, []);

  // Preload real stereo Yamaha C5 Grand Piano samples silently on studio launch
  useEffect(() => {
    pianoEngine.preloadDefaultBank();
  }, []);

  // Synchronously sync root CSS variables, scrollbars, color-scheme & native desktop bg in 1 lockstep frame
  const prevPresetIdRef = useRef<PresetId>(preset.id);
  useLayoutEffect(() => {
    const root = document.documentElement;
    const isSwitch = prevPresetIdRef.current !== preset.id;
    prevPresetIdRef.current = preset.id;

    if (isSwitch) {
      root.classList.add('theme-switching');
    }

    root.style.setProperty('--cadenza-grain', preset.grainColor);
    root.style.setProperty('--cadenza-grain-soft', preset.grainColorSoft);
    root.style.setProperty('--cadenza-scrollbar', preset.scrollbarThumb);
    root.style.setProperty('--cadenza-scrollbar-hover', preset.scrollbarHover);
    root.style.setProperty('--cadenza-slider-track', preset.sliderTrack);
    root.style.setProperty('--cadenza-accent', preset.accent);
    root.style.colorScheme = preset.isDark ? 'dark' : 'light';
    root.dataset.theme = preset.id;
    document.body.style.backgroundColor = preset.appBg;
    if (window.cadenzaDesktop) {
      void window.cadenzaDesktop.setBgColor(preset.appBg);
    }

    if (isSwitch) {
      void root.offsetHeight;
      const raf = requestAnimationFrame(() => {
        root.classList.remove('theme-switching');
      });
      return () => {
        cancelAnimationFrame(raf);
        root.classList.remove('theme-switching');
      };
    }
  }, [preset]);

  useEffect(() => {
    const desktop = window.cadenzaDesktop;
    if (!desktop) return;

    const unsubOpened = desktop.onOpenedFile((payload) => {
      try {
        const imported = parseDesktopFilePayload(payload);
        addCustomScore(imported);
        handleSelectScore(imported);
      } catch (err) {
        console.error('Desktop opened score parse error:', err);
      }
    });

    const unsubTrigger = desktop.onTriggerOpenDialog(async () => {
      const payload = await desktop.openScoreDialog();
      if (!payload) return;
      try {
        const imported = parseDesktopFilePayload(payload);
        addCustomScore(imported);
        handleSelectScore(imported);
      } catch (err) {
        console.error('Desktop open dialog parse error:', err);
      }
    });

    return () => {
      unsubOpened();
      unsubTrigger();
    };
  }, [addCustomScore, handleSelectScore]);

  // Track active practice seconds cleanly on pause/end (avoids 15s synchronous localStorage stalls mid-song!)
  useEffect(() => {
    if (!isPlaying && !waitMode) return;
    const startedAt = performance.now();
    return () => {
      const elapsedSec = Math.round((performance.now() - startedAt) / 1000);
      if (elapsedSec >= 3) {
        addPracticeSeconds(elapsedSec);
      }
    };
  }, [isPlaying, waitMode, addPracticeSeconds]);

  // Demo play from Scale & Chord Lab
  const handleDemoScalePlay = useCallback(
    (midis: number[], mode: 'sequence' | 'chord', fingers: number[], hand: 'right' | 'left') => {
      scaleDemoTimersRef.current.forEach((id) => window.clearTimeout(id));
      scaleDemoTimersRef.current = [];
      setIsPlaying(false);

      const source: ActiveNoteVisual['source'] = hand === 'right' ? 'auto-rh' : 'auto-lh';

      if (mode === 'chord') {
        const now = performance.now();
        const nextMap = new Map<number, ActiveNoteVisual>();
        midis.forEach((m, idx) => {
          pianoEngine.playNote(m, 0.76, 1.35);
          nextMap.set(m, { midi: m, source, velocity: 0.76, finger: fingers[idx], startedAt: now });
        });
        liveVisualBus.publish(nextMap, new Set());
        const t = window.setTimeout(() => liveVisualBus.clear(), 1350);
        scaleDemoTimersRef.current.push(t);
      } else {
        // Ascending then gentle descending sequence
        const fullSeq = [...midis, ...midis.slice(0, -1).reverse()];
        const fullFingers = [...fingers, ...fingers.slice(0, -1).reverse()];
        const stepMs = 290;

        fullSeq.forEach((m, i) => {
          const tOn = window.setTimeout(() => {
            pianoEngine.playNote(m, 0.76, 0.34);
            const map = new Map<number, ActiveNoteVisual>();
            map.set(m, {
              midi: m,
              source,
              velocity: 0.76,
              finger: fullFingers[i],
              startedAt: performance.now(),
            });
            liveVisualBus.publish(map, new Set());
          }, i * stepMs);
          scaleDemoTimersRef.current.push(tOn);
        });

        const tEnd = window.setTimeout(() => liveVisualBus.clear(), fullSeq.length * stepMs + 280);
        scaleDemoTimersRef.current.push(tEnd);
      }
    },
    []
  );

  // Shift+Click measure on sheet to quickly define A-B loop
  const handleSelectLoopMeasure = useCallback(
    (measureNum: number) => {
      setLoopRange((prev) => {
        if (!prev.enabled) {
          return { ...prev, enabled: true, startMeasure: measureNum, endMeasure: Math.min(totalMeasures, measureNum + 3) };
        }
        if (measureNum < prev.startMeasure) {
          return { ...prev, startMeasure: measureNum };
        }
        return { ...prev, endMeasure: measureNum };
      });
    },
    [totalMeasures]
  );

  // Deep-link action from Technique Guide Cards
  const handleApplyTechniqueAction = useCallback(
    (card: TechniqueCard) => {
      const cfg = card.actionConfig;
      if (cfg.scoreId) {
        const target = allScores.find((s) => s.id === cfg.scoreId);
        if (target) handleSelectScore(target);
      }
      if (cfg.tempoPct) {
        setTempoPct(cfg.tempoPct);
      }
      if (cfg.loopMeasures) {
        const [a, b] = cfg.loopMeasures;
        setLoopRange((prev) => ({
          ...prev,
          enabled: true,
          startMeasure: a,
          endMeasure: b,
          tempoPyramid: true,
          pyramidStartPct: cfg.tempoPct ?? 70,
          completedLoops: 0,
        }));
      }
      if (cfg.waitMode) {
        setIsPlaying(false);
        setWaitMode(true);
      }
      if (cfg.openLabTab) {
        setLabTab(cfg.openLabTab);
        setActivePanel('lab');
        if (cfg.subdivision) {
          setMetronome((m) => ({ ...m, subdivision: cfg.subdivision!, enabled: true }));
        }
        if (cfg.scaleRoot !== undefined || cfg.scalePatternId) {
          setScalePresetIntent({
            root: cfg.scaleRoot ?? 0,
            patternId: cfg.scalePatternId ?? 'major-scale',
          });
        }
      }
    },
    [allScores, handleSelectScore]
  );

  const handleTogglePlay = useCallback(() => {
    pianoEngine.ensureContext();
    if (waitMode) setWaitMode(false);
    if (!isPlaying && beatRef.current >= score.totalBeats - 0.1) {
      handleRestart();
    }
    if (isPlaying) {
      pianoEngine.stopAll();
      setCurrentBeat(beatRef.current);
      liveVisualBus.clear();
    }
    setIsPlaying((p) => !p);
  }, [waitMode, isPlaying, score.totalBeats, handleRestart]);

  const handleToggleWaitMode = useCallback(() => {
    pianoEngine.ensureContext();
    setIsPlaying(false);
    setCurrentBeat(beatRef.current);
    setWaitMode((prev) => {
      const next = !prev;
      if (next) {
        const start = loopRange.enabled ? (loopRange.startMeasure - 1) * beatsPerMeasure : beatRef.current;
        if (start >= score.totalBeats - 0.1) handleSeekBeat(0);
      }
      return next;
    });
  }, [loopRange.enabled, loopRange.startMeasure, beatsPerMeasure, score.totalBeats, handleSeekBeat]);

  const handleSelectPreset = useCallback(
    (id: PresetId) => {
      setBeautifier((prev) => ({ ...prev, presetId: id }));
    },
    [setBeautifier]
  );

  const handleChangeTimbre = useCallback((next: PianoTimbre) => {
    setTimbre(next);
    pianoEngine.setTimbre(next);
  }, []);

  const handleToggleFavorite = useCallback(() => {
    toggleFavorite(score.id);
  }, [toggleFavorite, score.id]);

  const handleOpenLibrary = useCallback(() => setShowLibrary(true), []);
  const handleToggleBeautifier = useCallback(
    () => setActivePanel((p) => (p === 'beautifier' ? 'none' : 'beautifier')),
    []
  );
  const handleToggleLab = useCallback(
    () => setActivePanel((p) => (p === 'lab' ? 'none' : 'lab')),
    []
  );
  const handleOpenTechniques = useCallback(() => setShowTechniques(true), []);
  const handleStartSlowPractice = useCallback(() => {
    setTempoPct(70);
    setWaitMode(false);
    setIsPlaying(true);
  }, []);
  const handleToggleMetronome = useCallback(() => {
    setMetronome((m) => ({ ...m, enabled: !m.enabled }));
  }, []);
  const handleToggleKeyHints = useCallback(() => {
    setShowKeyHints((v) => !v);
  }, []);
  const handleToggleSustain = useCallback(() => {
    setSustainActive((prev) => {
      const next = !prev;
      pianoEngine.setSustain(next);
      return next;
    });
  }, []);

  return (
    <div
      className="flex h-screen w-screen flex-col overflow-hidden"
      style={{
        background: preset.appBgGradient,
        color: preset.textPrimary,
      }}
    >
      {/* Top Conservatory Header */}
      <HeaderBar
        score={score}
        preset={preset}
        isFavorite={storage.favoriteIds.includes(score.id)}
        midiState={midiState}
        activePanel={activePanel}
        onSelectPreset={handleSelectPreset}
        onToggleFavorite={handleToggleFavorite}
        onOpenLibrary={handleOpenLibrary}
        onToggleBeautifier={handleToggleBeautifier}
        onToggleLab={handleToggleLab}
        onOpenTechniques={handleOpenTechniques}
      />

      {/* Main Studio Body (Sheet + Optional Right Drawer) */}
      <div className="relative flex flex-1 min-h-0 overflow-hidden">
        {/* Central Performance & Practice Stage */}
        <main className="flex flex-1 flex-col min-w-0 min-h-0 overflow-hidden">
          {/* Engraved Beautified Sheet Music Viewport */}
          {stageLayout !== 'waterfall-stage' && (
            <div className="flex-1 min-h-0 overflow-hidden">
              <SheetMusicView
                score={score}
                preset={preset}
                settings={storage.beautifier}
                currentBeat={currentBeat}
                beatRef={beatRef}
                isPlaying={isPlaying}
                waitingNoteIds={waitingNoteIds}
                loopRange={loopRange}
                onSeekBeat={handleSeekBeat}
                onSelectLoopMeasure={handleSelectLoopMeasure}
                onStartSlowPractice={handleStartSlowPractice}
              />
            </div>
          )}

          {/* Floating Transport & Deliberate Practice Control Dock */}
          <TransportDock
            score={score}
            preset={preset}
            isPlaying={isPlaying}
            waitMode={waitMode}
            currentBeat={currentBeat}
            beatRef={beatRef}
            tempoPct={tempoPct}
            handMode={handMode}
            timbre={timbre}
            stageLayout={stageLayout}
            metronomeEnabled={metronome.enabled}
            showKeyHints={showKeyHints}
            loopRange={loopRange}
            onTogglePlay={handleTogglePlay}
            onRestart={handleRestart}
            onSeekBeat={handleSeekBeat}
            onChangeTempoPct={setTempoPct}
            onToggleWaitMode={handleToggleWaitMode}
            onChangeHandMode={setHandMode}
            onChangeTimbre={handleChangeTimbre}
            onChangeStageLayout={setStageLayout}
            onToggleMetronome={handleToggleMetronome}
            onToggleKeyHints={handleToggleKeyHints}
            onUpdateLoopRange={setLoopRange}
          />

          {/* Luminous Falling Notes Waterfall + Spark Particles */}
          {stageLayout !== 'sheet-focus' && (
            <div className={stageLayout === 'waterfall-stage' ? 'flex-1 min-h-[220px]' : 'shrink-0'}>
              <FallingNotesCanvas
                score={score}
                sortedNotes={sortedNotes}
                preset={preset}
                keyboardRange={keyboardRange}
                currentBeat={currentBeat}
                beatRef={beatRef}
                isPlaying={isPlaying}
                beatsPerMeasure={beatsPerMeasure}
                userActiveNotes={userPressedNotes}
                showFingerings={storage.beautifier.showFingerings}
                height={stageLayout === 'waterfall-stage' ? 380 : 102}
              />
            </div>
          )}

          {/* Vivid Tactile Animated Virtual Piano */}
          <div className="shrink-0">
            <VirtualPiano
              preset={preset}
              keyboardRange={keyboardRange}
              userActiveNotes={userPressedNotes}
              guideNotes={guideNotes}
              scaleHintNotes={scaleHintNotes}
              sustainActive={sustainActive}
              showKeyHints={showKeyHints}
              showFingerings={storage.beautifier.showFingerings}
              baseOctaveMidi={baseOctaveMidi}
              onUserNoteOn={handleUserNoteOn}
              onUserNoteOff={handleUserNoteOff}
              onToggleSustain={handleToggleSustain}
              onChangeRange={setKeyboardRange}
            />
          </div>
        </main>

        {/* Right Side Panel: Score Beautifier OR Practice Lab */}
        {activePanel === 'beautifier' && (
          <ScoreBeautifierPanel
            preset={preset}
            settings={storage.beautifier}
            onChange={storage.setBeautifier}
            onClose={() => setActivePanel('none')}
          />
        )}

        {activePanel === 'lab' && (
          <PracticeLabDrawer
            preset={preset}
            activeTab={labTab}
            onChangeTab={setLabTab}
            metronome={metronome}
            currentMetronomeStep={metronomeStep}
            onChangeMetronome={setMetronome}
            stats={storage.stats}
            lastPlayedUserMidi={lastPlayedUserMidi}
            onSightReadingResult={storage.recordSightReading}
            onUpdateScaleHints={setScaleHintNotes}
            onDemoScalePlay={handleDemoScalePlay}
            initialScaleRoot={scalePresetIntent.root}
            initialScalePatternId={scalePresetIntent.patternId}
            onClose={() => setActivePanel('none')}
          />
        )}
      </div>

      {/* Score Collection & Import Modal */}
      {showLibrary && (
        <ScoreLibraryModal
          preset={preset}
          allScores={allScores}
          activeScoreId={score.id}
          favoriteIds={storage.favoriteIds}
          collections={storage.collections}
          onSelectScore={handleSelectScore}
          onToggleFavorite={storage.toggleFavorite}
          onImportScore={storage.addCustomScore}
          onDeleteCustomScore={storage.deleteCustomScore}
          onCreateCollection={storage.createCollection}
          onToggleScoreInCollection={storage.toggleScoreInCollection}
          onClose={() => setShowLibrary(false)}
        />
      )}

      {/* Illustrated Piano Pedagogy & Technique Guide Modal */}
      {showTechniques && (
        <TechniqueGuideModal
          preset={preset}
          onApplyTechniqueAction={handleApplyTechniqueAction}
          onClose={() => setShowTechniques(false)}
        />
      )}
    </div>
  );
}
