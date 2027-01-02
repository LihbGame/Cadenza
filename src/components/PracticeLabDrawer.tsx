import React, { useEffect, useRef, useState } from 'react';
import { MetronomeConfig, PracticeStats } from '../types/music';
import { VisualPreset } from '../themes/presets';
import { SCALE_PATTERNS, ScalePattern } from '../data/techniques';
import {
  midiToJianpu,
  midiToNoteName,
  midiToSolfege,
  midiToStaffPitch,
} from '../utils/musicTheory';
import { pianoEngine } from '../audio/pianoEngine';
import {
  Award,
  CheckCircle2,
  Eye,
  Flame,
  Hand,
  Music,
  Play,
  RefreshCw,
  Sparkles,
  Timer,
  X,
} from 'lucide-react';

export type LabTab = 'metronome' | 'sight-reading' | 'scales' | 'routine';

interface PracticeLabDrawerProps {
  preset: VisualPreset;
  activeTab: LabTab;
  onChangeTab: (tab: LabTab) => void;
  metronome: MetronomeConfig;
  currentMetronomeStep: number;
  scoreBpm: number;
  tempoPct: number;
  scoreBeatsPerBar: number;
  isScorePlaying: boolean;
  onChangeMetronome: (next: MetronomeConfig) => void;
  stats: PracticeStats;
  lastPlayedUserMidi: { midi: number; seq: number } | null;
  onSightReadingResult: (correct: boolean, streak: number) => void;
  onUpdateScaleHints: (hints: Map<number, { finger?: number; isRoot?: boolean }>) => void;
  onDemoScalePlay: (midis: number[], mode: 'sequence' | 'chord', fingers: number[], hand: 'right' | 'left') => void;
  initialScaleRoot?: number;
  initialScalePatternId?: string;
  onClose: () => void;
}

const ROOT_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

// Mini crisp SVG single-note staff for the Sight-Reading Flash Trainer
function MiniSightStaff({
  midi,
  clef,
  preset,
  feedback,
}: {
  midi: number;
  clef: 'treble' | 'bass';
  preset: VisualPreset;
  feedback: 'idle' | 'correct' | 'wrong';
}) {
  const sp = midiToStaffPitch(midi, 'C');
  const lineSpacing = 11;
  const half = lineSpacing / 2;
  const topY = 38;
  const bottomY = topY + lineSpacing * 4;
  const bottomDia = clef === 'treble' ? 30 : 18;
  const topDia = clef === 'treble' ? 38 : 26;
  const noteY = bottomY - (sp.diatonicIndex - bottomDia) * half;

  const ledgers: number[] = [];
  if (sp.diatonicIndex < bottomDia) {
    for (let d = bottomDia - 2; d >= sp.diatonicIndex; d -= 2) {
      ledgers.push(bottomY - (d - bottomDia) * half);
    }
  } else if (sp.diatonicIndex > topDia) {
    for (let d = topDia + 2; d <= sp.diatonicIndex; d += 2) {
      ledgers.push(bottomY - (d - bottomDia) * half);
    }
  }

  const noteColor =
    feedback === 'correct'
      ? preset.userColor
      : feedback === 'wrong'
        ? preset.guideColor
        : preset.inkPrimary;

  return (
    <svg viewBox="0 0 240 120" className="w-full h-32">
      {/* 5 Staff lines */}
      {[0, 1, 2, 3, 4].map((i) => (
        <line
          key={i}
          x1="20"
          y1={topY + i * lineSpacing}
          x2="220"
          y2={topY + i * lineSpacing}
          stroke={preset.staffLine}
          strokeWidth="1.2"
        />
      ))}

      {/* Clef label */}
      <text
        x="34"
        y={clef === 'treble' ? topY + 34 : topY + 26}
        fontSize="13"
        fontWeight="700"
        fontFamily={preset.titleFont}
        fill={preset.accent}
      >
        {clef === 'treble' ? 'Treble' : 'Bass'}
      </text>

      {/* Ledger lines */}
      {ledgers.map((ly, idx) => (
        <line
          key={idx}
          x1="126"
          y1={ly}
          x2="156"
          y2={ly}
          stroke={preset.barLine}
          strokeWidth="1.3"
        />
      ))}

      {/* Halo */}
      {feedback !== 'idle' && (
        <circle cx="141" cy={noteY} r="15" fill={noteColor} opacity="0.22" />
      )}

      {/* Accidental */}
      {sp.accidental && (
        <text x="121" y={noteY + 5} fontSize="16" fontWeight="700" fill={noteColor}>
          {sp.accidental}
        </text>
      )}

      {/* Notehead */}
      <ellipse
        cx="141"
        cy={noteY}
        rx="7.5"
        ry="5.4"
        transform={`rotate(-18 141 ${noteY})`}
        fill={noteColor}
      />

      {/* Stem */}
      <line
        x1={noteY >= topY + lineSpacing * 2 ? 148 : 134}
        y1={noteY}
        x2={noteY >= topY + lineSpacing * 2 ? 148 : 134}
        y2={noteY >= topY + lineSpacing * 2 ? noteY - 34 : noteY + 34}
        stroke={noteColor}
        strokeWidth="1.6"
      />
    </svg>
  );
}

export const PracticeLabDrawer: React.FC<PracticeLabDrawerProps> = ({
  preset,
  activeTab,
  onChangeTab,
  metronome,
  currentMetronomeStep,
  scoreBpm,
  tempoPct,
  scoreBeatsPerBar,
  isScorePlaying,
  onChangeMetronome,
  stats,
  lastPlayedUserMidi,
  onSightReadingResult,
  onUpdateScaleHints,
  onDemoScalePlay,
  initialScaleRoot = 0,
  initialScalePatternId = 'major-scale',
  onClose,
}) => {
  // Tap tempo state
  const tapTimesRef = useRef<number[]>([]);

  // Sight-reading flash trainer state
  const [srClef, setSrClef] = useState<'treble' | 'bass' | 'grand'>('treble');
  const [srIncludeBlack, setSrIncludeBlack] = useState(false);
  const [srTarget, setSrTarget] = useState<{ midi: number; clef: 'treble' | 'bass'; shownAt: number }>({
    midi: 64,
    clef: 'treble',
    shownAt: Date.now(),
  });
  const [srFeedback, setSrFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [srStreak, setSrStreak] = useState(0);
  const [srLastMs, setSrLastMs] = useState<number | null>(null);
  const [srShowHint, setSrShowHint] = useState(false);
  const lastHandledSeqRef = useRef<number>(-1);

  // Scale & Chord Atlas state
  const [scaleRoot, setScaleRoot] = useState<number>(initialScaleRoot);
  const [scalePatternId, setScalePatternId] = useState<string>(initialScalePatternId);
  const [scaleHand, setScaleHand] = useState<'right' | 'left'>('right');
  const [showScaleOnKeys, setShowScaleOnKeys] = useState<boolean>(true);

  // Routine checklist
  const [routineChecks, setRoutineChecks] = useState<Record<string, boolean>>({
    warmup: false,
    sight: false,
    deliberate: false,
    runthrough: false,
  });

  useEffect(() => {
    setScaleRoot(initialScaleRoot);
  }, [initialScaleRoot]);

  useEffect(() => {
    setScalePatternId(initialScalePatternId);
  }, [initialScalePatternId]);

  const activePattern: ScalePattern =
    SCALE_PATTERNS.find((p) => p.id === scalePatternId) ?? SCALE_PATTERNS[0];

  // Sync Scale / Chord hints to virtual piano when on Scales tab
  useEffect(() => {
    if (activeTab !== 'scales' || !showScaleOnKeys) {
      onUpdateScaleHints(new Map());
      return;
    }
    const baseMidi = (scaleHand === 'right' ? 60 : 48) + scaleRoot;
    const fingers = scaleHand === 'right' ? activePattern.rhFingers : activePattern.lhFingers;
    const map = new Map<number, { finger?: number; isRoot?: boolean }>();
    activePattern.intervals.forEach((iv, idx) => {
      map.set(baseMidi + iv, {
        finger: fingers[idx],
        isRoot: iv % 12 === 0,
      });
    });
    onUpdateScaleHints(map);
    return () => onUpdateScaleHints(new Map());
  }, [activeTab, scaleRoot, scalePatternId, scaleHand, showScaleOnKeys, activePattern, onUpdateScaleHints]);

  // Generate a new sight-reading target
  const nextSightTarget = (prevMidi?: number) => {
    const pickClef: 'treble' | 'bass' =
      srClef === 'grand' ? (Math.random() < 0.5 ? 'treble' : 'bass') : srClef;
    const whiteTreble = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79]; // C4..G5
    const whiteBass = [43, 45, 47, 48, 50, 52, 53, 55, 57, 59, 60]; // G2..C4
    const pool = srIncludeBlack
      ? pickClef === 'treble'
        ? Array.from({ length: 18 }, (_, i) => 60 + i)
        : Array.from({ length: 18 }, (_, i) => 43 + i)
      : pickClef === 'treble'
        ? whiteTreble
        : whiteBass;

    let chosen = pool[Math.floor(Math.random() * pool.length)];
    if (chosen === prevMidi && pool.length > 1) {
      chosen = pool[(pool.indexOf(chosen) + 1) % pool.length];
    }
    setSrTarget({ midi: chosen, clef: pickClef, shownAt: Date.now() });
    setSrFeedback('idle');
    setSrShowHint(false);
  };

  // Listen to piano key presses when on Sight-Reading tab!
  useEffect(() => {
    if (activeTab !== 'sight-reading' || !lastPlayedUserMidi) return;
    if (lastPlayedUserMidi.seq === lastHandledSeqRef.current) return;
    lastHandledSeqRef.current = lastPlayedUserMidi.seq;

    if (lastPlayedUserMidi.midi === srTarget.midi) {
      const elapsed = Date.now() - srTarget.shownAt;
      const nextStreak = srStreak + 1;
      setSrStreak(nextStreak);
      setSrLastMs(elapsed);
      setSrFeedback('correct');
      onSightReadingResult(true, nextStreak);
      window.setTimeout(() => nextSightTarget(srTarget.midi), 480);
    } else {
      setSrStreak(0);
      setSrFeedback('wrong');
      onSightReadingResult(false, 0);
      window.setTimeout(() => setSrFeedback('idle'), 500);
    }
  }, [lastPlayedUserMidi, activeTab, srTarget, srStreak]);

  const handleTapTempo = () => {
    const now = performance.now();
    const list = tapTimesRef.current.filter((t) => now - t < 2500);
    list.push(now);
    tapTimesRef.current = list;
    if (list.length >= 2) {
      let sum = 0;
      for (let i = 1; i < list.length; i++) sum += list[i] - list[i - 1];
      const avgMs = sum / (list.length - 1);
      const bpm = Math.max(36, Math.min(208, Math.round(60000 / avgMs)));
      onChangeMetronome({ ...metronome, bpm, syncWithScore: false });
    }
  };

  // Live effective BPM (automatically synced to score BPM * tempoPct when syncWithScore is on)
  const effectiveDisplayBpm = metronome.syncWithScore
    ? Math.max(20, Math.round(((scoreBpm * tempoPct) / 100) * 10) / 10)
    : metronome.bpm;
  const effectiveBeatsPerBar = metronome.syncWithScore ? scoreBeatsPerBar : metronome.beatsPerBar;

  // Compute pendulum angle smoothly from beat step
  const beatIndex = Math.floor(currentMetronomeStep / metronome.subdivision) % effectiveBeatsPerBar;
  const pendulumAngle = metronome.enabled ? (beatIndex % 2 === 0 ? -24 : 24) : 0;

  const accuracyPct =
    stats.waitModeAttempts > 0
      ? Math.round((stats.waitModeHits / stats.waitModeAttempts) * 100)
      : 100;
  const totalMins = Math.round(stats.totalPracticeSeconds / 60);

  return (
    <aside
      className="animate-soft-in relative z-30 flex h-full w-84 sm:w-96 shrink-0 flex-col overflow-hidden backdrop-blur-xl"
      style={{
        backgroundColor: preset.surfaceElevated,
        borderLeft: `1px solid ${preset.surfaceBorder}`,
        color: preset.textPrimary,
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3"
        style={{ borderBottom: `1px solid ${preset.surfaceBorder}` }}
      >
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4" style={{ color: preset.accent }} />
          <div>
            <h2 className="text-sm font-semibold leading-tight">练琴技巧实验室</h2>
            <p className="text-[11px]" style={{ color: preset.textMuted }}>
              Conservatory Practice Companion
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex h-7 w-7 items-center justify-center rounded-lg transition hover:opacity-80 cursor-pointer"
          style={{ color: preset.textMuted }}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* 4 Interactive Tool Tabs */}
      <div
        className="grid grid-cols-4 gap-1 p-2"
        style={{ borderBottom: `1px solid ${preset.surfaceBorder}`, backgroundColor: preset.appBg }}
      >
        {(
          [
            { id: 'metronome', label: '节拍器', icon: Timer },
            { id: 'sight-reading', label: '视奏练', icon: Eye },
            { id: 'scales', label: '音阶图', icon: Music },
            { id: 'routine', label: '手账', icon: Award },
          ] as Array<{ id: LabTab; label: string; icon: React.ComponentType<{ className?: string }> }>
        ).map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onChangeTab(t.id)}
              className="flex flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition cursor-pointer"
              style={{
                backgroundColor: active ? preset.accent : 'transparent',
                color: active ? preset.accentContrast : preset.textSecondary,
              }}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* TAB 1: SMART SUBDIVISION METRONOME */}
        {activeTab === 'metronome' && (
          <div className="space-y-4">
            {/* Animated Pendulum Visual Card */}
            <div
              className="relative flex flex-col items-center rounded-2xl p-4 overflow-hidden"
              style={{
                backgroundColor: preset.appBg,
                border: `1px solid ${preset.surfaceBorder}`,
              }}
            >
              <svg viewBox="0 0 180 120" className="w-44 h-28">
                {/* Vintage Metronome Pyramid Silhouette */}
                <path
                  d="M 55 112 L 78 14 Q 90 8 102 14 L 125 112 Z"
                  fill={preset.surfaceElevated}
                  stroke={preset.surfaceBorder}
                  strokeWidth="1.5"
                />
                {/* Center scale ticks */}
                {[30, 46, 62, 78, 94].map((y) => (
                  <line key={y} x1="85" y1={y} x2="95" y2={y} stroke={preset.textMuted} strokeWidth="1" opacity="0.4" />
                ))}
                {/* Swinging Pendulum Arm */}
                <g
                  style={{
                    transformOrigin: '90px 104px',
                    transform: `rotate(${pendulumAngle}deg)`,
                    transition: `transform ${Math.max(120, Math.round(60000 / effectiveDisplayBpm) * 0.72)}ms cubic-bezier(0.37, 0, 0.63, 1)`,
                  }}
                >
                  <line x1="90" y1="104" x2="90" y2="20" stroke={preset.accent} strokeWidth="2.4" strokeLinecap="round" />
                  {/* Sliding brass weight shifts height with BPM */}
                  <polygon
                    points={`83,${26 + ((Math.min(208, Math.max(40, effectiveDisplayBpm)) - 40) / 168) * 56} 97,${26 + ((Math.min(208, Math.max(40, effectiveDisplayBpm)) - 40) / 168) * 56} 94,${36 + ((Math.min(208, Math.max(40, effectiveDisplayBpm)) - 40) / 168) * 56} 86,${36 + ((Math.min(208, Math.max(40, effectiveDisplayBpm)) - 40) / 168) * 56}`}
                    fill={preset.rhColor}
                  />
                </g>
                <circle cx="90" cy="104" r="5" fill={preset.accent} />
              </svg>

              {/* Beat Pulse Orbs */}
              <div className="mt-2 flex items-center gap-2.5">
                {Array.from({ length: effectiveBeatsPerBar }).map((_, bIdx) => {
                  const isCurrent = metronome.enabled && beatIndex === bIdx;
                  const isDownbeat = bIdx === 0;
                  return (
                    <div
                      key={bIdx}
                      className="flex h-7 w-7 items-center justify-center rounded-full font-mono text-xs font-bold transition-transform duration-100"
                      style={{
                        transform: isCurrent ? 'scale(1.2)' : 'scale(1)',
                        backgroundColor: isCurrent
                          ? isDownbeat
                            ? preset.rhColor
                            : preset.accent
                          : preset.surfaceElevated,
                        color: isCurrent ? '#FFFFFF' : preset.textMuted,
                        border: `1.5px solid ${isCurrent ? 'transparent' : preset.surfaceBorder}`,
                        boxShadow: isCurrent ? `0 0 14px ${preset.rhGlow}` : 'none',
                      }}
                    >
                      {bIdx + 1}
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="font-mono text-3xl font-bold tabular-nums">
                  {Number.isInteger(effectiveDisplayBpm)
                    ? effectiveDisplayBpm
                    : effectiveDisplayBpm.toFixed(1)}
                </span>
                <span className="text-xs" style={{ color: preset.textMuted }}>
                  BPM
                </span>
              </div>

              {isScorePlaying ? (
                <div
                  className="mt-1.5 rounded-full px-2.5 py-0.5 text-[10.5px] font-medium"
                  style={{ backgroundColor: preset.accentSoft, color: preset.accent }}
                >
                  已与播放时钟强拍锁定 · {tempoPct}% 速
                </div>
              ) : metronome.syncWithScore ? (
                <div
                  className="mt-1.5 rounded-full px-2.5 py-0.5 text-[10.5px] font-medium"
                  style={{ backgroundColor: preset.accentSoft, color: preset.accent }}
                >
                  自动跟随曲谱 ({scoreBpm} × {tempoPct}%)
                </div>
              ) : null}
            </div>

            {/* Sync with Score Toggle */}
            <label
              className="flex items-center justify-between rounded-xl px-3 py-2 text-xs cursor-pointer"
              style={{
                backgroundColor: metronome.syncWithScore ? preset.accentSoft : preset.appBg,
                border: `1px solid ${metronome.syncWithScore ? preset.accent : preset.surfaceBorder}`,
              }}
            >
              <div>
                <div className="font-semibold">跟随曲谱速度与拍号</div>
                <div className="text-[10.5px]" style={{ color: preset.textSecondary }}>
                  慢练、变速、A-B 循环自动对齐强拍
                </div>
              </div>
              <input
                type="checkbox"
                checked={metronome.syncWithScore}
                style={{ accentColor: preset.accent }}
                onChange={(e) => {
                  const checked = e.target.checked;
                  onChangeMetronome({
                    ...metronome,
                    syncWithScore: checked,
                    bpm: checked ? Math.max(20, Math.round((scoreBpm * tempoPct) / 100)) : metronome.bpm,
                    beatsPerBar: checked ? scoreBeatsPerBar : metronome.beatsPerBar,
                  });
                }}
              />
            </label>

            {/* Start/Stop & Tap Tempo */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChangeMetronome({ ...metronome, enabled: !metronome.enabled })}
                className="flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold shadow-sm transition cursor-pointer"
                style={{
                  backgroundColor: metronome.enabled ? preset.guideColor : preset.accent,
                  color: '#FFFFFF',
                }}
              >
                <Timer className="h-3.5 w-3.5" />
                {metronome.enabled ? '停止节拍器' : '启动节拍器'}
              </button>
              <button
                type="button"
                onClick={handleTapTempo}
                className="rounded-xl py-2.5 text-xs font-semibold transition hover:opacity-90 cursor-pointer"
                style={{
                  backgroundColor: preset.appBg,
                  border: `1px solid ${preset.surfaceBorder}`,
                  color: preset.textPrimary,
                }}
              >
                点击测速 (Tap)
              </button>
            </div>

            {/* BPM Slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span style={{ color: preset.textSecondary }}>
                  {metronome.syncWithScore ? '手动覆盖速度 (拖动将切换为独立测速)' : '速度调节'}
                </span>
                <span className="font-mono text-[11px]" style={{ color: preset.textMuted }}>
                  {effectiveDisplayBpm < 66 ? 'Largo / Adagio 慢板' : effectiveDisplayBpm < 96 ? 'Andante 行板' : effectiveDisplayBpm < 126 ? 'Moderato / Allegro' : 'Vivace / Presto 快板'}
                </span>
              </div>
              <input
                type="range"
                min={36}
                max={208}
                value={Math.round(effectiveDisplayBpm)}
                onChange={(e) =>
                  onChangeMetronome({
                    ...metronome,
                    bpm: parseInt(e.target.value, 10),
                    syncWithScore: false,
                  })
                }
                className="cadenza-slider w-full"
                style={{ color: preset.accent }}
              />
            </div>

            {/* Subdivision Selector (Pedagogy feature!) */}
            <div>
              <div className="mb-1.5 text-xs font-semibold">节拍细分 (Subdivision)</div>
              <div className="grid grid-cols-4 gap-1.5">
                {(
                  [
                    { val: 1, label: '♩ 四分' },
                    { val: 2, label: '♫ 八分' },
                    { val: 3, label: '3 三连音' },
                    { val: 4, label: '♬ 十六分' },
                  ] as const
                ).map((sub) => (
                  <button
                    key={sub.val}
                    type="button"
                    onClick={() => onChangeMetronome({ ...metronome, subdivision: sub.val })}
                    className="rounded-xl py-2 text-[11px] font-medium transition cursor-pointer"
                    style={{
                      backgroundColor: metronome.subdivision === sub.val ? preset.accent : preset.appBg,
                      color: metronome.subdivision === sub.val ? preset.accentContrast : preset.textSecondary,
                      border: `1px solid ${preset.surfaceBorder}`,
                    }}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Beats per Bar */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold">拍号每小节拍数</span>
              <div className="flex gap-1.5">
                {[2, 3, 4, 6].map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => onChangeMetronome({ ...metronome, beatsPerBar: b, syncWithScore: false })}
                    className="h-8 w-8 rounded-lg font-mono text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor: effectiveBeatsPerBar === b ? preset.accent : preset.appBg,
                      color: effectiveBeatsPerBar === b ? preset.accentContrast : preset.textSecondary,
                      border: `1px solid ${preset.surfaceBorder}`,
                    }}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SIGHT-READING FLASH TRAINER */}
        {activeTab === 'sight-reading' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <Flame className="h-4 w-4" style={{ color: preset.accent }} />
                <span>连对: {srStreak}</span>
                <span className="opacity-35">|</span>
                <span style={{ color: preset.textMuted }}>最高 {stats.sightReadingBestStreak}</span>
              </div>
              {srLastMs !== null && (
                <span className="font-mono text-[11px]" style={{ color: preset.userColor }}>
                  {(srLastMs / 1000).toFixed(2)}s
                </span>
              )}
            </div>

            {/* Clef & Difficulty selector */}
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex rounded-xl p-0.5" style={{ backgroundColor: preset.appBg, border: `1px solid ${preset.surfaceBorder}` }}>
                {(
                  [
                    { id: 'treble', label: '高音谱' },
                    { id: 'bass', label: '低音谱' },
                    { id: 'grand', label: '混合大谱表' },
                  ] as const
                ).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSrClef(c.id);
                      nextSightTarget(srTarget.midi);
                    }}
                    className="rounded-lg px-2.5 py-1 text-[11px] font-medium cursor-pointer"
                    style={{
                      backgroundColor: srClef === c.id ? preset.accent : 'transparent',
                      color: srClef === c.id ? preset.accentContrast : preset.textSecondary,
                    }}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <label className="inline-flex items-center gap-1.5 text-[11px] cursor-pointer" style={{ color: preset.textSecondary }}>
                <input
                  type="checkbox"
                  checked={srIncludeBlack}
                  style={{ accentColor: preset.accent }}
                  onChange={(e) => setSrIncludeBlack(e.target.checked)}
                />
                含黑键
              </label>
            </div>

            {/* Target Note Card */}
            <div
              className="rounded-2xl p-3 text-center"
              style={{
                backgroundColor: preset.paperBg,
                border: `1.5px solid ${
                  srFeedback === 'correct'
                    ? preset.userColor
                    : srFeedback === 'wrong'
                      ? preset.guideColor
                      : preset.paperEdge
                }`,
              }}
            >
              <MiniSightStaff midi={srTarget.midi} clef={srTarget.clef} preset={preset} feedback={srFeedback} />

              <div className="mt-1 flex items-center justify-center gap-2 text-xs">
                {srFeedback === 'correct' ? (
                  <span className="font-semibold" style={{ color: preset.userColor }}>
                    ✓ 完美！{midiToNoteName(srTarget.midi)} ({midiToSolfege(srTarget.midi)})
                  </span>
                ) : srFeedback === 'wrong' ? (
                  <span className="font-semibold" style={{ color: preset.guideColor }}>
                    再试一次！注意谱号与线间位置
                  </span>
                ) : srShowHint ? (
                  <span className="font-mono font-semibold" style={{ color: preset.accent }}>
                    提示：{midiToNoteName(srTarget.midi)} · 唱名 {midiToSolfege(srTarget.midi)} · 简谱 {midiToJianpu(srTarget.midi)}
                  </span>
                ) : (
                  <span style={{ color: preset.textMuted }}>
                    请在下方虚拟钢琴 / 电脑键盘 / MIDI 琴弹下这个音！
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setSrShowHint(true);
                  pianoEngine.playNote(srTarget.midi, 0.72, 0.8);
                }}
                className="rounded-xl py-2 text-xs font-medium cursor-pointer"
                style={{
                  backgroundColor: preset.appBg,
                  border: `1px solid ${preset.surfaceBorder}`,
                  color: preset.textPrimary,
                }}
              >
                听音并显示提示
              </button>
              <button
                type="button"
                onClick={() => nextSightTarget(srTarget.midi)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: preset.accent, color: preset.accentContrast }}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                换下一题
              </button>
            </div>

            {/* Anchor Reference Tip */}
            <div
              className="rounded-xl p-3 text-[11px] leading-relaxed"
              style={{ backgroundColor: preset.accentSoft, color: preset.textSecondary }}
            >
              <strong style={{ color: preset.textPrimary }}>视奏锚点秘诀：</strong>
              记住高音第二线是 <span className="font-mono font-semibold">G4</span>、高音下加一线是{' '}
              <span className="font-mono font-semibold">C4</span>、低音第四线是{' '}
              <span className="font-mono font-semibold">F3</span>。其余音只需按邻近线间步数秒推！
            </div>
          </div>
        )}

        {/* TAB 3: INTERACTIVE SCALE, CHORD & ARPEGGIO ATLAS */}
        {activeTab === 'scales' && (
          <div className="space-y-4">
            {/* Root Key Picker */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                <span>选择主音 (Root)</span>
                <label className="inline-flex items-center gap-1.5 text-[11px] font-normal cursor-pointer" style={{ color: preset.textSecondary }}>
                  <input
                    type="checkbox"
                    checked={showScaleOnKeys}
                    style={{ accentColor: preset.accent }}
                    onChange={(e) => setShowScaleOnKeys(e.target.checked)}
                  />
                  在琴键亮灯标指法
                </label>
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {ROOT_NAMES.map((name, idx) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setScaleRoot(idx)}
                    className="rounded-lg py-1.5 font-mono text-xs font-semibold transition cursor-pointer"
                    style={{
                      backgroundColor: scaleRoot === idx ? preset.accent : preset.appBg,
                      color: scaleRoot === idx ? preset.accentContrast : preset.textPrimary,
                      border: `1px solid ${preset.surfaceBorder}`,
                    }}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>

            {/* Hand selector */}
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold">
                <Hand className="h-3.5 w-3.5" style={{ color: preset.accent }} />
                指法手别
              </span>
              <div className="inline-flex rounded-xl p-0.5" style={{ backgroundColor: preset.appBg, border: `1px solid ${preset.surfaceBorder}` }}>
                {(['right', 'left'] as const).map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setScaleHand(h)}
                    className="rounded-lg px-3 py-1 text-xs font-medium cursor-pointer"
                    style={{
                      backgroundColor: scaleHand === h ? (h === 'right' ? preset.rhColor : preset.lhColor) : 'transparent',
                      color: scaleHand === h ? '#FFFFFF' : preset.textSecondary,
                    }}
                  >
                    {h === 'right' ? '右手 RH' : '左手 LH'}
                  </button>
                ))}
              </div>
            </div>

            {/* Pattern List */}
            <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
              {SCALE_PATTERNS.map((pat) => {
                const selected = pat.id === scalePatternId;
                return (
                  <button
                    key={pat.id}
                    type="button"
                    onClick={() => setScalePatternId(pat.id)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition cursor-pointer"
                    style={{
                      backgroundColor: selected ? preset.accentSoft : preset.appBg,
                      border: `1px solid ${selected ? preset.accent : preset.surfaceBorder}`,
                    }}
                  >
                    <div>
                      <div className="text-xs font-semibold">{pat.name}</div>
                      <div className="text-[10px]" style={{ color: preset.textMuted }}>
                        {pat.nameEn}
                      </div>
                    </div>
                    <span
                      className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                      style={{ backgroundColor: preset.surfaceElevated, color: preset.textSecondary }}
                    >
                      {pat.category}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Selected Pattern Details + Demo Button */}
            <div
              className="rounded-2xl p-3.5 space-y-2.5"
              style={{ backgroundColor: preset.appBg, border: `1px solid ${preset.surfaceBorder}` }}
            >
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold">
                  {ROOT_NAMES[scaleRoot]} {activePattern.name}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const base = (scaleHand === 'right' ? 60 : 48) + scaleRoot;
                    const midis = activePattern.intervals.map((iv) => base + iv);
                    const fingers = scaleHand === 'right' ? activePattern.rhFingers : activePattern.lhFingers;
                    onDemoScalePlay(midis, activePattern.playMode, fingers, scaleHand);
                  }}
                  className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer"
                  style={{ backgroundColor: preset.accent, color: preset.accentContrast }}
                >
                  <Play className="h-3 w-3" />
                  自动示范
                </button>
              </div>

              {/* Note & Fingering pill sequence */}
              <div className="flex flex-wrap gap-1.5">
                {activePattern.intervals.map((iv, idx) => {
                  const midi = (scaleHand === 'right' ? 60 : 48) + scaleRoot + iv;
                  const finger = (scaleHand === 'right' ? activePattern.rhFingers : activePattern.lhFingers)[idx];
                  return (
                    <div
                      key={idx}
                      className="flex flex-col items-center rounded-lg px-2 py-1"
                      style={{
                        backgroundColor: preset.surfaceElevated,
                        border: `1px solid ${iv % 12 === 0 ? preset.accent : preset.surfaceBorder}`,
                      }}
                    >
                      <span className="font-mono text-[11px] font-bold">{midiToNoteName(midi).replace(/\d/, '')}</span>
                      <span className="font-mono text-[9.5px]" style={{ color: preset.accent }}>
                        {finger}指
                      </span>
                    </div>
                  );
                })}
              </div>

              <p className="text-[11px] leading-relaxed" style={{ color: preset.textSecondary }}>
                💡 {activePattern.tip}
              </p>
            </div>
          </div>
        )}

        {/* TAB 4: PRACTICE JOURNAL & CONSERVATORY SESSION PLANNER */}
        {activeTab === 'routine' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: '累计练琴时长', value: `${totalMins} 分钟`, sub: '持续积累肌肉记忆' },
                { label: '累计触键音符', value: `${stats.notesPlayed}`, sub: '每一次落键都有回响' },
                { label: '跟随模式准确率', value: `${accuracyPct}%`, sub: `${stats.waitModeHits}/${stats.waitModeAttempts} 命中` },
                { label: '视奏最高连对', value: `${stats.sightReadingBestStreak}`, sub: `累计答对 ${stats.sightReadingTotalCorrect} 题` },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl p-3"
                  style={{ backgroundColor: preset.appBg, border: `1px solid ${preset.surfaceBorder}` }}
                >
                  <div className="text-[10.5px]" style={{ color: preset.textMuted }}>
                    {stat.label}
                  </div>
                  <div className="mt-1 font-mono text-lg font-bold" style={{ color: preset.accent }}>
                    {stat.value}
                  </div>
                  <div className="text-[10px] mt-0.5" style={{ color: preset.textSecondary }}>
                    {stat.sub}
                  </div>
                </div>
              ))}
            </div>

            {/* Scientific 4-Step Practice Session Checklist */}
            <div
              className="rounded-2xl p-4 space-y-2.5"
              style={{ backgroundColor: preset.appBg, border: `1px solid ${preset.surfaceBorder}` }}
            >
              <div className="text-xs font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" style={{ color: preset.accent }} />
                学院派 45 分钟科学练琴清单
              </div>
              {[
                {
                  id: 'warmup',
                  title: '1. 热身与放松 (10 min)',
                  desc: '弹一遍《哈农第1条》或大调音阶，关注手腕放松与均匀颗粒感。',
                },
                {
                  id: 'sight',
                  title: '2. 视奏闪电训练 (5 min)',
                  desc: '完成 15–20 题高低音谱表读谱训练，培养不低头看手的直觉。',
                },
                {
                  id: 'deliberate',
                  title: '3. 刻意练习与慢练阶梯 (20 min)',
                  desc: '对当前乐曲最难的 2–4 小节设 A-B 循环，70% 慢速零失误后逐步提速。',
                },
                {
                  id: 'runthrough',
                  title: '4. 完整音乐性通弹 (10 min)',
                  desc: '关闭辅助标注，关注强弱起伏与踏板共鸣，享受完整演奏！',
                },
              ].map((step) => (
                <label
                  key={step.id}
                  className="flex items-start gap-2.5 rounded-xl p-2.5 cursor-pointer transition"
                  style={{
                    backgroundColor: routineChecks[step.id] ? preset.accentSoft : preset.surfaceElevated,
                    border: `1px solid ${preset.surfaceBorder}`,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={Boolean(routineChecks[step.id])}
                    onChange={(e) =>
                      setRoutineChecks((prev) => ({ ...prev, [step.id]: e.target.checked }))
                    }
                    className="mt-0.5 h-4 w-4 cursor-pointer"
                    style={{ accentColor: preset.accent }}
                  />
                  <div>
                    <div
                      className={`text-xs font-semibold ${routineChecks[step.id] ? 'line-through opacity-65' : ''}`}
                    >
                      {step.title}
                    </div>
                    <div className="mt-0.5 text-[11px] leading-relaxed" style={{ color: preset.textSecondary }}>
                      {step.desc}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
