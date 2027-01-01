import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { connectWebMidi, MidiConnectionState } from './midi/webMidi';
import {
  COMPUTER_KEY_TO_SEMITONE_OFFSET,
  getBeatsPerMeasure,
} from './utils/musicTheory';
import { usePracticeStorage } from './hooks/usePracticeStorage';
import { HeaderBar } from './components/HeaderBar';
import { PieceCoachStrip } from './components/PieceCoachStrip';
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

  // Active note visuals on piano keys & sheet music
  const [userPressedNotes, setUserPressedNotes] = useState<Map<number, ActiveNoteVisual>>(new Map());
  const [autoActiveNotes, setAutoActiveNotes] = useState<Map<number, ActiveNoteVisual>>(new Map());
  const [activeNoteIds, setActiveNoteIds] = useState<Set<string>>(new Set());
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

  // Sequencer internal refs (avoids React render jitter)
  const beatRef = useRef(0);
  const triggeredNoteIdsRef = useRef<Set<string>>(new Set());
  const lastFrameTimeRef = useRef<number>(0);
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
      setAutoActiveNotes(new Map());
      setActiveNoteIds(new Set());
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
      storage.recordRecentScore(nextScore.id);
    },
    [storage]
  );

  // Seek to a specific beat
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
    setAutoActiveNotes(new Map());
    setActiveNoteIds(new Set());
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

  // Trigger a single score note's sound + piano key highlight
  const triggerScoreNote = useCallback(
    (note: ScoreNote, effBpm: number, isGuideAccompaniment = false) => {
      const secPerBeat = 60 / effBpm;
      const durSec = Math.max(0.14, note.durationBeats * secPerBeat * 0.94);

      if (note.pedal === 'down') {
        pianoEngine.setSustain(true);
        setSustainActive(true);
        window.setTimeout(() => {
          pianoEngine.setSustain(false);
          setSustainActive(false);
        }, Math.max(300, Math.min(2600, durSec * 1000)));
      }

      pianoEngine.playNote(
        note.midi,
        (note.velocity ?? 0.74) * (isGuideAccompaniment ? 0.85 : 1),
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
      storage.recordPracticeNote();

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
            storage.recordWaitModeResult(true);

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
            storage.recordWaitModeResult(false);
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
      storage,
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

  // Core 60fps Auto-Play Sequencer Loop
  useEffect(() => {
    if (!isPlaying || waitMode) return;

    lastFrameTimeRef.current = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dtSec = Math.min(0.1, (now - lastFrameTimeRef.current) / 1000);
      lastFrameTimeRef.current = now;

      const effBpm = (score.bpm * tempoPct) / 100;
      const beatsPerSec = effBpm / 60;
      const nextBeat = beatRef.current + dtSec * beatsPerSec;

      const loopStartBeat = loopRange.enabled ? (loopRange.startMeasure - 1) * beatsPerMeasure : 0;
      const loopEndBeat = loopRange.enabled
        ? Math.min(score.totalBeats, loopRange.endMeasure * beatsPerMeasure)
        : score.totalBeats;

      // Trigger all notes crossed during this frame
      for (const note of sortedNotes) {
        if (note.startBeat > nextBeat) break;
        if (note.startBeat >= loopStartBeat - 0.01 && !triggeredNoteIdsRef.current.has(note.id)) {
          triggeredNoteIdsRef.current.add(note.id);
          if (shouldAutoPlayNote(note)) {
            triggerScoreNote(note, effBpm, false);
          }
        }
      }

      // Compute currently sounding notes for vivid piano key + sheet music highlights
      const activeIds = new Set<string>();
      const activeMap = new Map<number, ActiveNoteVisual>();
      for (const note of sortedNotes) {
        const endBeat = note.startBeat + Math.max(0.18, note.durationBeats * 0.92);
        if (nextBeat >= note.startBeat - 0.02 && nextBeat <= endBeat) {
          if (shouldAutoPlayNote(note)) {
            activeIds.add(note.id);
            activeMap.set(note.midi, {
              midi: note.midi,
              source: note.hand === 'right' ? 'auto-rh' : 'auto-lh',
              velocity: note.velocity ?? 0.74,
              finger: note.finger,
              startedAt: now,
            });
          } else if (handMode === 'accompany-lh' || handMode === 'accompany-rh') {
            // Soft guide glow for the hand the user is supposed to play along with
            activeIds.add(note.id);
            activeMap.set(note.midi, {
              midi: note.midi,
              source: 'guide',
              velocity: 0.5,
              finger: note.finger,
              startedAt: now,
            });
          }
        }
      }
      setActiveNoteIds(activeIds);
      setAutoActiveNotes(activeMap);

      // Handle Loop Boundary or Piece Completion
      if (nextBeat >= loopEndBeat) {
        if (loopRange.enabled) {
          beatRef.current = loopStartBeat;
          setCurrentBeat(loopStartBeat);
          const triggered = new Set<string>();
          for (const n of sortedNotes) {
            if (n.startBeat < loopStartBeat - 0.01) triggered.add(n.id);
          }
          triggeredNoteIdsRef.current = triggered;

          // Tempo Pyramid auto-ramp!
          if (loopRange.tempoPyramid) {
            setLoopRange((prev) => ({ ...prev, completedLoops: prev.completedLoops + 1 }));
            setTempoPct((prev) =>
              Math.min(loopRange.pyramidTargetPct, prev + loopRange.pyramidStepPct)
            );
          }
        } else {
          beatRef.current = score.totalBeats;
          setCurrentBeat(score.totalBeats);
          setIsPlaying(false);
          setAutoActiveNotes(new Map());
          setActiveNoteIds(new Set());
          return;
        }
      } else {
        beatRef.current = nextBeat;
        setCurrentBeat(nextBeat);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [
    isPlaying,
    waitMode,
    score.bpm,
    score.totalBeats,
    tempoPct,
    sortedNotes,
    loopRange,
    beatsPerMeasure,
    shouldAutoPlayNote,
    triggerScoreNote,
    handMode,
  ]);

  // Independent Smart Subdivision Metronome Timer
  useEffect(() => {
    if (!metronome.enabled) return;
    const subIntervalMs = Math.max(70, (60000 / metronome.bpm) / metronome.subdivision);
    let step = 0;

    const fire = () => {
      const totalStepsPerBar = metronome.beatsPerBar * metronome.subdivision;
      const posInBar = step % totalStepsPerBar;
      const isDownbeat = posInBar === 0;
      const isMainBeat = posInBar % metronome.subdivision === 0;
      pianoEngine.playMetronomeClick(
        isDownbeat ? 'downbeat' : isMainBeat ? 'beat' : 'subdivision',
        metronome.volume
      );
      setMetronomeStep(step);
      step++;
    };

    fire();
    const id = window.setInterval(fire, subIntervalMs);
    return () => window.clearInterval(id);
  }, [metronome.enabled, metronome.bpm, metronome.beatsPerBar, metronome.subdivision, metronome.volume]);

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
          handleUserNoteOn(midi, 0.78);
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
        handleUserNoteOff(midi);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [baseOctaveMidi, handleUserNoteOn, handleUserNoteOff]);

  // Connect Web MIDI API automatically if supported
  useEffect(() => {
    let cleanup = () => {};
    void connectWebMidi({
      onNoteOn: (midi, vel) => handleUserNoteOn(midi, vel),
      onNoteOff: (midi) => handleUserNoteOff(midi),
      onSustainChange: (active) => {
        pianoEngine.setSustain(active);
        setSustainActive(active);
      },
      onStateChange: (state) => setMidiState(state),
    }).then((fn) => {
      cleanup = fn;
    });
    return () => cleanup();
  }, [handleUserNoteOn, handleUserNoteOff]);

  // Native Electron Desktop integration (sync theme bg, handle Ctrl+O & CLI opened score files)
  useEffect(() => {
    const desktop = window.cadenzaDesktop;
    if (!desktop) return;
    void desktop.setBgColor(preset.appBg);
  }, [preset.appBg]);

  useEffect(() => {
    const desktop = window.cadenzaDesktop;
    if (!desktop) return;

    const unsubOpened = desktop.onOpenedFile((payload) => {
      try {
        const imported = parseDesktopFilePayload(payload);
        storage.addCustomScore(imported);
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
        storage.addCustomScore(imported);
        handleSelectScore(imported);
      } catch (err) {
        console.error('Desktop open dialog parse error:', err);
      }
    });

    return () => {
      unsubOpened();
      unsubTrigger();
    };
  }, [storage, handleSelectScore]);

  // Track active practice minutes gently every 15s while playing or in wait mode
  useEffect(() => {
    if (!isPlaying && !waitMode) return;
    const id = window.setInterval(() => {
      storage.addPracticeSeconds(15);
    }, 15000);
    return () => window.clearInterval(id);
  }, [isPlaying, waitMode, storage]);

  // Merge auto-played & user-played keys for unified luminous rendering
  const combinedActiveNotes = useMemo(() => {
    const merged = new Map<number, ActiveNoteVisual>(autoActiveNotes);
    userPressedNotes.forEach((v, k) => merged.set(k, v));
    return merged;
  }, [autoActiveNotes, userPressedNotes]);

  const fallingActiveColors = useMemo(() => {
    const map = new Map<number, { color: string; velocity: number }>();
    combinedActiveNotes.forEach((vis, midi) => {
      const color =
        vis.source === 'auto-rh'
          ? preset.rhColor
          : vis.source === 'auto-lh'
            ? preset.lhColor
            : vis.source === 'user'
              ? preset.userColor
              : preset.guideColor;
      map.set(midi, { color, velocity: vis.velocity });
    });
    return map;
  }, [combinedActiveNotes, preset]);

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
        setAutoActiveNotes(nextMap);
        const t = window.setTimeout(() => setAutoActiveNotes(new Map()), 1350);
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
            setAutoActiveNotes(map);
          }, i * stepMs);
          scaleDemoTimersRef.current.push(tOn);
        });

        const tEnd = window.setTimeout(() => setAutoActiveNotes(new Map()), fullSeq.length * stepMs + 280);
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

  const handleTogglePlay = () => {
    pianoEngine.ensureContext();
    if (waitMode) setWaitMode(false);
    if (!isPlaying && beatRef.current >= score.totalBeats - 0.1) {
      handleRestart();
    }
    setIsPlaying((p) => !p);
  };

  const handleToggleWaitMode = () => {
    pianoEngine.ensureContext();
    setIsPlaying(false);
    setWaitMode((prev) => {
      const next = !prev;
      if (next) {
        const start = loopRange.enabled ? (loopRange.startMeasure - 1) * beatsPerMeasure : beatRef.current;
        if (start >= score.totalBeats - 0.1) handleSeekBeat(0);
      }
      return next;
    });
  };

  const handleSelectPreset = (id: PresetId) => {
    storage.setBeautifier((prev) => ({ ...prev, presetId: id }));
  };

  const handleChangeTimbre = (next: PianoTimbre) => {
    setTimbre(next);
    pianoEngine.setTimbre(next);
  };

  return (
    <div
      className="flex h-screen w-screen flex-col overflow-hidden transition-colors duration-500"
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
        onToggleFavorite={() => storage.toggleFavorite(score.id)}
        onOpenLibrary={() => setShowLibrary(true)}
        onToggleBeautifier={() =>
          setActivePanel((p) => (p === 'beautifier' ? 'none' : 'beautifier'))
        }
        onToggleLab={() => setActivePanel((p) => (p === 'lab' ? 'none' : 'lab'))}
        onOpenTechniques={() => setShowTechniques(true)}
      />

      {/* Main Studio Body (Sheet + Optional Right Drawer) */}
      <div className="relative flex flex-1 min-h-0 overflow-hidden">
        {/* Central Performance & Practice Stage */}
        <main className="flex flex-1 flex-col min-w-0 min-h-0 overflow-hidden">
          {/* Collapsible Piece Practice Coach Strip */}
          {stageLayout !== 'waterfall-stage' && (
            <PieceCoachStrip
              score={score}
              preset={preset}
              waitMode={waitMode}
              onStartSlowPractice={() => {
                setTempoPct(70);
                setWaitMode(false);
                setIsPlaying(true);
              }}
              onToggleWaitMode={handleToggleWaitMode}
              onOpenTechniques={() => setShowTechniques(true)}
            />
          )}

          {/* Engraved Beautified Sheet Music Viewport */}
          {stageLayout !== 'waterfall-stage' && (
            <div className="flex-1 min-h-0 overflow-hidden">
              <SheetMusicView
                score={score}
                preset={preset}
                settings={storage.beautifier}
                currentBeat={currentBeat}
                isPlaying={isPlaying}
                activeNoteIds={activeNoteIds}
                waitingNoteIds={waitingNoteIds}
                loopRange={loopRange}
                onSeekBeat={handleSeekBeat}
                onSelectLoopMeasure={handleSelectLoopMeasure}
                onOpenBeautifier={() => setActivePanel('beautifier')}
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
            onToggleMetronome={() =>
              setMetronome((m) => ({ ...m, enabled: !m.enabled }))
            }
            onToggleKeyHints={() => setShowKeyHints((v) => !v)}
            onUpdateLoopRange={setLoopRange}
          />

          {/* Luminous Falling Notes Waterfall + Spark Particles */}
          {stageLayout !== 'sheet-focus' && (
            <div className={stageLayout === 'waterfall-stage' ? 'flex-1 min-h-[220px]' : 'shrink-0'}>
              <FallingNotesCanvas
                score={score}
                preset={preset}
                keyboardRange={keyboardRange}
                currentBeat={currentBeat}
                beatsPerMeasure={beatsPerMeasure}
                activeMidis={fallingActiveColors}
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
              activeNotes={combinedActiveNotes}
              guideNotes={guideNotes}
              scaleHintNotes={scaleHintNotes}
              sustainActive={sustainActive}
              showKeyHints={showKeyHints}
              showFingerings={storage.beautifier.showFingerings}
              baseOctaveMidi={baseOctaveMidi}
              onUserNoteOn={handleUserNoteOn}
              onUserNoteOff={handleUserNoteOff}
              onToggleSustain={() => {
                const next = !sustainActive;
                pianoEngine.setSustain(next);
                setSustainActive(next);
              }}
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
