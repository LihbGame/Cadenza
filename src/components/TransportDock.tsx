import React, { useEffect, useRef, useState } from 'react';
import {
  HandMode,
  LoopRange,
  PerformanceMode,
  PianoTimbre,
  Score,
  StageLayout,
} from '../types/music';
import { VisualPreset } from '../themes/presets';
import { getBeatsPerMeasure } from '../utils/musicTheory';
import {
  Columns2,
  Feather,
  Gauge,
  Hand,
  Keyboard,
  Layers,
  Music,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Sparkles,
  Timer,
  TrendingUp,
} from 'lucide-react';
import { TimbreSelector } from './TimbreSelector';

interface TransportDockProps {
  score: Score;
  preset: VisualPreset;
  isPlaying: boolean;
  waitMode: boolean;
  currentBeat: number;
  beatRef?: React.MutableRefObject<number>;
  tempoPct: number;
  handMode: HandMode;
  performanceMode: PerformanceMode;
  timbre: PianoTimbre;
  stageLayout: StageLayout;
  metronomeEnabled: boolean;
  showKeyHints: boolean;
  loopRange: LoopRange;
  onTogglePlay: () => void;
  onRestart: () => void;
  onSeekBeat: (beat: number) => void;
  onChangeTempoPct: (pct: number) => void;
  onToggleWaitMode: () => void;
  onChangeHandMode: (mode: HandMode) => void;
  onTogglePerformanceMode: () => void;
  onChangeTimbre: (timbre: PianoTimbre) => void;
  onChangeStageLayout: (layout: StageLayout) => void;
  onToggleMetronome: () => void;
  onToggleKeyHints: () => void;
  onUpdateLoopRange: (next: LoopRange) => void;
}

const HAND_MODE_OPTIONS: Array<{ value: HandMode; label: string; desc: string }> = [
  { value: 'both', label: '双手自动', desc: '左右手完整示范自动弹奏' },
  { value: 'right', label: '仅右手', desc: '只弹奏右手旋律声部' },
  { value: 'left', label: '仅左手', desc: '只弹奏左手伴奏声部' },
  { value: 'accompany-lh', label: '伴奏练右', desc: '软件自动弹左手，你弹右手！' },
  { value: 'accompany-rh', label: '伴奏练左', desc: '软件自动弹右手，你弹左手！' },
];

export const TransportDock: React.FC<TransportDockProps> = React.memo(({
  score,
  preset,
  isPlaying,
  waitMode,
  currentBeat,
  beatRef,
  tempoPct,
  handMode,
  performanceMode,
  timbre,
  stageLayout,
  metronomeEnabled,
  showKeyHints,
  loopRange,
  onTogglePlay,
  onRestart,
  onSeekBeat,
  onChangeTempoPct,
  onToggleWaitMode,
  onChangeHandMode,
  onTogglePerformanceMode,
  onChangeTimbre,
  onChangeStageLayout,
  onToggleMetronome,
  onToggleKeyHints,
  onUpdateLoopRange,
}) => {
  const [showLoopPopover, setShowLoopPopover] = useState(false);
  const measureTextRef = useRef<HTMLSpanElement>(null);
  const scrubberRef = useRef<HTMLInputElement>(null);

  const beatsPerMeasure = getBeatsPerMeasure(score.timeSignature);
  const totalMeasures = Math.max(1, Math.ceil(score.totalBeats / beatsPerMeasure));
  const currentMeasure = Math.min(totalMeasures, Math.floor(currentBeat / beatsPerMeasure) + 1);
  const effectiveBpm = Math.round((score.bpm * tempoPct) / 100);

  // Sync scrubber & measure counter directly via DOM refs during playback (ZERO React re-renders!)
  useEffect(() => {
    const syncDom = (beat: number) => {
      const clamped = Math.max(0, Math.min(score.totalBeats, beat));
      if (scrubberRef.current) {
        scrubberRef.current.value = String(clamped);
      }
      if (measureTextRef.current) {
        const m = Math.min(totalMeasures, Math.floor(clamped / beatsPerMeasure) + 1);
        measureTextRef.current.textContent = `M${m}/${totalMeasures}`;
      }
    };

    syncDom(isPlaying && beatRef ? beatRef.current : currentBeat);
    if (!isPlaying || !beatRef) return;

    const id = window.setInterval(() => {
      syncDom(beatRef.current);
    }, 100);
    return () => window.clearInterval(id);
  }, [isPlaying, beatRef, currentBeat, score.totalBeats, totalMeasures, beatsPerMeasure]);

  return (
    <div
      className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-4 py-2"
      style={{
        backgroundColor: preset.surfaceElevated,
        borderTop: `1px solid ${preset.surfaceBorder}`,
        borderBottom: `1px solid ${preset.surfaceBorder}`,
      }}
    >
      {/* Left: Play/Pause, Restart, Scrubber & Wait Mode */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onTogglePlay}
          className="flex h-9 w-9 items-center justify-center rounded-full shadow-md transition hover:scale-105 active:scale-95 cursor-pointer"
          style={{
            background: `linear-gradient(135deg, ${preset.accent} 0%, ${preset.rhColor} 100%)`,
            color: preset.accentContrast,
            boxShadow: isPlaying ? `0 0 18px ${preset.rhGlow}` : '0 4px 12px rgba(0,0,0,0.18)',
          }}
          title={isPlaying ? '暂停自动弹奏' : '开始按乐谱自动弹奏'}
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-[1px]" />}
        </button>

        <button
          type="button"
          onClick={onRestart}
          className="flex h-8 w-8 items-center justify-center rounded-full transition hover:scale-105 cursor-pointer"
          style={{
            backgroundColor: preset.surfaceElevated,
            border: `1px solid ${preset.surfaceBorder}`,
            color: preset.textSecondary,
          }}
          title="回到起点重新开始"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>

        {/* Wait Mode (Interactive Follow-Along) */}
        <button
          type="button"
          onClick={onToggleWaitMode}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition hover:scale-[1.02] cursor-pointer"
          style={{
            backgroundColor: waitMode ? preset.guideColor : preset.surfaceElevated,
            color: waitMode ? '#FFFFFF' : preset.textPrimary,
            border: `1px solid ${waitMode ? preset.guideColor : preset.surfaceBorder}`,
            boxShadow: waitMode ? `0 0 16px ${preset.guideGlow}` : 'none',
          }}
          title="跟随等待模式：高亮下一个目标音符与琴键，等你弹对后自动推进！"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>{waitMode ? '跟随等待中' : '跟随练琴'}</span>
        </button>

        {/* Measure Progress Scrubber */}
        <div className="hidden md:flex items-center gap-2 pl-1">
          <span
            ref={measureTextRef}
            className="font-mono text-[11px] font-medium tabular-nums"
            style={{ color: preset.textSecondary }}
          >
            M{currentMeasure}/{totalMeasures}
          </span>
          <input
            ref={scrubberRef}
            type="range"
            min={0}
            max={score.totalBeats}
            step={0.25}
            defaultValue={Math.min(score.totalBeats, currentBeat)}
            onChange={(e) => onSeekBeat(parseFloat(e.target.value))}
            className="cadenza-slider w-24 lg:w-36"
            style={{ color: preset.accent }}
            title="拖动跳转到任意位置"
          />
        </div>
      </div>

      {/* Center: Tempo Speed, Hand Mode, A-B Loop & Tempo Pyramid */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Tempo Speed Slider */}
        <div
          className="flex items-center gap-2 rounded-full px-3 py-1"
          style={{
            backgroundColor: preset.surfaceElevated,
            border: `1px solid ${preset.surfaceBorder}`,
          }}
        >
          <Gauge className="h-3.5 w-3.5 shrink-0" style={{ color: preset.accent }} />
          <input
            type="range"
            min={30}
            max={145}
            step={5}
            value={tempoPct}
            onChange={(e) => onChangeTempoPct(parseInt(e.target.value, 10))}
            className="cadenza-slider w-16 sm:w-20"
            style={{ color: preset.accent }}
            title="调节弹奏速度百分比 (30%–145%)"
          />
          <button
            type="button"
            onClick={() => onChangeTempoPct(tempoPct === 100 ? 70 : 100)}
            className="font-mono text-[11px] font-semibold tabular-nums cursor-pointer"
            style={{ color: preset.textPrimary }}
            title="点击在 70% 慢练与 100% 原速间快速切换"
          >
            {tempoPct}% <span className="opacity-55">({effectiveBpm})</span>
          </button>
        </div>

        {/* Hand Separation / Accompaniment Selector */}
        <div
          className="flex items-center gap-1 rounded-full px-2 py-1"
          style={{
            backgroundColor: preset.surfaceElevated,
            border: `1px solid ${preset.surfaceBorder}`,
          }}
        >
          <Hand className="h-3.5 w-3.5 ml-1 shrink-0" style={{ color: preset.lhColor }} />
          <select
            value={handMode}
            onChange={(e) => onChangeHandMode(e.target.value as HandMode)}
            className="bg-transparent text-xs font-medium outline-none cursor-pointer pr-1"
            style={{ color: preset.textPrimary }}
            title="选择双手自动、单手示范或伴奏合练模式"
          >
            {HAND_MODE_OPTIONS.map((opt) => (
              <option
                key={opt.value}
                value={opt.value}
                style={{ backgroundColor: preset.paperBg, color: preset.textPrimary }}
              >
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* A-B Loop & Tempo Pyramid Button + Popover */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowLoopPopover((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition cursor-pointer"
            style={{
              backgroundColor: loopRange.enabled ? preset.accentSoft : preset.surfaceElevated,
              border: `1px solid ${loopRange.enabled ? preset.accent : preset.surfaceBorder}`,
              color: loopRange.enabled ? preset.accent : preset.textPrimary,
            }}
            title="刻意练习：设置 A-B 段落循环与慢练自动阶梯提速"
          >
            <Repeat className="h-3.5 w-3.5" />
            <span>
              {loopRange.enabled
                ? `A-B (M${loopRange.startMeasure}-${loopRange.endMeasure})`
                : 'A-B 循环'}
            </span>
            {loopRange.enabled && loopRange.tempoPyramid && (
              <TrendingUp className="h-3 w-3" />
            )}
          </button>

          {showLoopPopover && (
            <div
              className="animate-soft-in absolute bottom-12 right-0 sm:left-0 z-50 w-72 rounded-2xl p-4 shadow-2xl backdrop-blur-xl"
              style={{
                backgroundColor: preset.surfaceElevated,
                border: `1px solid ${preset.surfaceBorder}`,
                color: preset.textPrimary,
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="text-xs font-semibold flex items-center gap-1.5">
                  <Repeat className="h-3.5 w-3.5" style={{ color: preset.accent }} />
                  刻意练习 · A-B 循环与慢练阶梯
                </div>
                <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={loopRange.enabled}
                    style={{ accentColor: preset.accent }}
                    onChange={(e) =>
                      onUpdateLoopRange({
                        ...loopRange,
                        enabled: e.target.checked,
                        completedLoops: 0,
                      })
                    }
                  />
                  <span>启用</span>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2.5 mb-3">
                <label className="text-[11px]" style={{ color: preset.textSecondary }}>
                  起点小节 A
                  <input
                    type="number"
                    min={1}
                    max={totalMeasures}
                    value={loopRange.startMeasure}
                    onChange={(e) => {
                      const start = Math.max(1, Math.min(totalMeasures, parseInt(e.target.value, 10) || 1));
                      onUpdateLoopRange({
                        ...loopRange,
                        enabled: true,
                        startMeasure: start,
                        endMeasure: Math.max(start, loopRange.endMeasure),
                      });
                    }}
                    className="mt-1 w-full rounded-lg px-2 py-1 font-mono text-xs"
                    style={{
                      backgroundColor: preset.appBg,
                      border: `1px solid ${preset.surfaceBorder}`,
                      color: preset.textPrimary,
                    }}
                  />
                </label>
                <label className="text-[11px]" style={{ color: preset.textSecondary }}>
                  终点小节 B
                  <input
                    type="number"
                    min={loopRange.startMeasure}
                    max={totalMeasures}
                    value={loopRange.endMeasure}
                    onChange={(e) => {
                      const end = Math.max(
                        loopRange.startMeasure,
                        Math.min(totalMeasures, parseInt(e.target.value, 10) || totalMeasures)
                      );
                      onUpdateLoopRange({
                        ...loopRange,
                        enabled: true,
                        endMeasure: end,
                      });
                    }}
                    className="mt-1 w-full rounded-lg px-2 py-1 font-mono text-xs"
                    style={{
                      backgroundColor: preset.appBg,
                      border: `1px solid ${preset.surfaceBorder}`,
                      color: preset.textPrimary,
                    }}
                  />
                </label>
              </div>

              {/* Tempo Pyramid Auto-Ramp */}
              <div
                className="rounded-xl p-2.5"
                style={{
                  backgroundColor: preset.accentSoft,
                  border: `1px solid ${preset.surfaceBorder}`,
                }}
              >
                <label className="flex items-center justify-between text-xs font-medium cursor-pointer">
                  <span className="flex items-center gap-1.5">
                    <TrendingUp className="h-3.5 w-3.5" style={{ color: preset.accent }} />
                    慢练阶梯自动提速
                  </span>
                  <input
                    type="checkbox"
                    checked={loopRange.tempoPyramid}
                    style={{ accentColor: preset.accent }}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      onUpdateLoopRange({
                        ...loopRange,
                        enabled: checked ? true : loopRange.enabled,
                        tempoPyramid: checked,
                        completedLoops: 0,
                      });
                      if (checked) onChangeTempoPct(loopRange.pyramidStartPct);
                    }}
                  />
                </label>
                <p className="mt-1 text-[10.5px] leading-relaxed" style={{ color: preset.textSecondary }}>
                  每完整循环 1 遍，速度自动 +{loopRange.pyramidStepPct}%（从 {loopRange.pyramidStartPct}% 渐进至 {loopRange.pyramidTargetPct}%）。
                  {loopRange.completedLoops > 0 && ` 已完成 ${loopRange.completedLoops} 轮！`}
                </p>
              </div>

              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowLoopPopover(false)}
                  className="rounded-lg px-3 py-1 text-xs font-medium cursor-pointer"
                  style={{ backgroundColor: preset.accent, color: preset.accentContrast }}
                >
                  完成
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right: Expressive/Strict Mode, Timbre Studio, Metronome, Key Hints & Stage Layout */}
      <div className="flex items-center gap-1.5">
        {/* Expressive Performance vs Strict Metronome Mode Toggle */}
        <button
          type="button"
          onClick={onTogglePerformanceMode}
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-medium transition hover:scale-[1.01] cursor-pointer"
          style={{
            backgroundColor: performanceMode === 'expressive' ? preset.accentSoft : preset.surfaceElevated,
            border: `1px solid ${performanceMode === 'expressive' ? preset.accent : preset.surfaceBorder}`,
            color: performanceMode === 'expressive' ? preset.accent : preset.textSecondary,
          }}
          title={
            performanceMode === 'expressive'
              ? '当前：演奏示范模式（和声延音踏板 + 旋律声部平衡 + 乐句呼吸弹性速度）· 点击切换为严格节拍模式'
              : '当前：严格节拍模式（恒定 BPM 零弹性速度，适合节拍器跟练）· 点击切换为演奏示范模式'
          }
        >
          <Feather className="h-3 w-3 shrink-0" />
          <span className="hidden xl:inline">{performanceMode === 'expressive' ? '演奏表情' : '严格节拍'}</span>
        </button>

        {/* Rich 6-Timbre Studio Selector */}
        <TimbreSelector preset={preset} timbre={timbre} onChangeTimbre={onChangeTimbre} />

        {/* Metronome Quick Toggle */}
        <button
          type="button"
          onClick={onToggleMetronome}
          className="flex h-8 w-8 items-center justify-center rounded-full transition cursor-pointer"
          style={{
            backgroundColor: metronomeEnabled ? preset.accent : preset.surfaceElevated,
            color: metronomeEnabled ? preset.accentContrast : preset.textSecondary,
            border: `1px solid ${metronomeEnabled ? preset.accent : preset.surfaceBorder}`,
          }}
          title={metronomeEnabled ? '关闭节拍器' : '开启节拍器'}
        >
          <Timer className="h-3.5 w-3.5" />
        </button>

        {/* Computer Keyboard Keycap Hints */}
        <button
          type="button"
          onClick={onToggleKeyHints}
          className="flex h-8 w-8 items-center justify-center rounded-full transition cursor-pointer"
          style={{
            backgroundColor: showKeyHints ? preset.accentSoft : preset.surfaceElevated,
            color: showKeyHints ? preset.accent : preset.textSecondary,
            border: `1px solid ${showKeyHints ? preset.accent : preset.surfaceBorder}`,
          }}
          title="显示/隐藏电脑键盘弹奏键位提示 (Z-M / Q-P)"
        >
          <Keyboard className="h-3.5 w-3.5" />
        </button>

        {/* Stage View Switcher (Split / Sheet Focus / Waterfall Stage) */}
        <div
          className="inline-flex items-center rounded-full p-0.5"
          style={{
            backgroundColor: preset.surfaceElevated,
            border: `1px solid ${preset.surfaceBorder}`,
          }}
        >
          {(
            [
              { id: 'split', icon: Columns2, title: '双视窗：美化乐谱 + 灵动瀑布流' },
              { id: 'sheet-focus', icon: Music, title: '专注乐谱：最大化五线谱视野' },
              { id: 'waterfall-stage', icon: Layers, title: '舞台演出：大瀑布流光效模式' },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = stageLayout === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeStageLayout(item.id)}
                className="flex h-7 w-7 items-center justify-center rounded-full transition cursor-pointer"
                style={{
                  backgroundColor: active ? preset.accent : 'transparent',
                  color: active ? preset.accentContrast : preset.textMuted,
                }}
                title={item.title}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
});
