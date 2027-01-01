import React, { useState } from 'react';
import { Score } from '../types/music';
import { VisualPreset } from '../themes/presets';
import { ChevronDown, ChevronUp, Lightbulb, Sparkles } from 'lucide-react';

interface PieceCoachStripProps {
  score: Score;
  preset: VisualPreset;
  waitMode: boolean;
  onStartSlowPractice: () => void;
  onToggleWaitMode: () => void;
  onOpenTechniques: () => void;
}

export const PieceCoachStrip: React.FC<PieceCoachStripProps> = React.memo(({
  score,
  preset,
  waitMode,
  onStartSlowPractice,
  onToggleWaitMode,
  onOpenTechniques,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);

  const tips = score.practiceTips.length > 0 ? score.practiceTips : [score.description];
  const currentTip = tips[tipIndex % tips.length];

  if (collapsed) {
    return (
      <div className="flex justify-center px-4 pt-1.5">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[11px] transition hover:opacity-90 cursor-pointer"
          style={{
            backgroundColor: preset.surface,
            border: `1px solid ${preset.surfaceBorder}`,
            color: preset.textSecondary,
          }}
        >
          <Lightbulb className="h-3 w-3" style={{ color: preset.accent }} />
          <span>展开本曲练琴贴士</span>
          <ChevronDown className="h-3 w-3" />
        </button>
      </div>
    );
  }

  return (
    <div className="px-4 pt-1.5 md:px-7">
      <div
        className="mx-auto flex max-w-[1040px] flex-wrap items-center justify-between gap-2.5 rounded-xl px-3 py-1.5 backdrop-blur-md transition-all"
        style={{
          backgroundColor: preset.surface,
          border: `1px solid ${preset.surfaceBorder}`,
        }}
      >
        {/* Left: Mini Artwork + Rotating Tip */}
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <img
            src={score.coverArt || preset.artwork}
            alt={score.title}
            className="hidden sm:block h-7 w-11 shrink-0 rounded-lg object-cover border border-black/10"
          />
          <div className="min-w-0 flex-1 flex items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold shrink-0" style={{ color: preset.accent }}>
              <Lightbulb className="h-3.5 w-3.5 shrink-0" />
              <span>心法 ({(tipIndex % tips.length) + 1}/{tips.length})</span>
            </span>
            <p className="truncate text-xs leading-snug" style={{ color: preset.textPrimary }}>
              {currentTip}
            </p>
            {tips.length > 1 && (
              <button
                type="button"
                onClick={() => setTipIndex((i) => i + 1)}
                className="shrink-0 text-[11px] underline cursor-pointer opacity-75 hover:opacity-100"
                style={{ color: preset.accent }}
              >
                换一条
              </button>
            )}
          </div>
        </div>

        {/* Right: Quick Action Chips + Collapse */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onStartSlowPractice}
            className="rounded-full px-2.5 py-1 text-[11px] font-medium transition hover:scale-[1.02] cursor-pointer"
            style={{
              backgroundColor: preset.accentSoft,
              color: preset.accent,
              border: `1px solid ${preset.surfaceBorder}`,
            }}
          >
            70% 慢练
          </button>
          <button
            type="button"
            onClick={onToggleWaitMode}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition hover:scale-[1.02] cursor-pointer"
            style={{
              backgroundColor: waitMode ? preset.guideColor : preset.surfaceElevated,
              color: waitMode ? '#FFFFFF' : preset.textPrimary,
              border: `1px solid ${preset.surfaceBorder}`,
            }}
          >
            <Sparkles className="h-3 w-3" />
            <span>{waitMode ? '退出跟随' : '跟弹模式'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenTechniques}
            className="hidden md:inline-block rounded-full px-2.5 py-1 text-[11px] font-medium transition hover:opacity-85 cursor-pointer"
            style={{
              backgroundColor: preset.surfaceElevated,
              color: preset.textSecondary,
              border: `1px solid ${preset.surfaceBorder}`,
            }}
          >
            更多心法
          </button>
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            className="flex h-6 w-6 items-center justify-center rounded-full opacity-60 hover:opacity-100 cursor-pointer"
            style={{ color: preset.textSecondary }}
            title="收起提示条以最大化乐谱空间"
          >
            <ChevronUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
});
