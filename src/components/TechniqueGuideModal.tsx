import React from 'react';
import { TechniqueCard } from '../types/music';
import { TECHNIQUE_CARDS } from '../data/techniques';
import { VisualPreset } from '../themes/presets';
import { AlertTriangle, ArrowRight, BookOpen, CheckCircle2, Sparkles, X } from 'lucide-react';

interface TechniqueGuideModalProps {
  preset: VisualPreset;
  onApplyTechniqueAction: (card: TechniqueCard) => void;
  onClose: () => void;
}

export const TechniqueGuideModal: React.FC<TechniqueGuideModalProps> = ({
  preset,
  onApplyTechniqueAction,
  onClose,
}) => {
  const glassBackdrop = preset.isDark ? 'rgba(6, 9, 18, 0.42)' : 'rgba(26, 22, 18, 0.22)';
  const glassShellBg = preset.isDark ? 'rgba(15, 22, 38, 0.80)' : 'rgba(255, 252, 246, 0.82)';
  const glassCardBg = preset.isDark ? 'rgba(22, 31, 52, 0.72)' : 'rgba(255, 253, 249, 0.78)';
  const glassBorder = preset.isDark ? 'rgba(190, 212, 250, 0.16)' : 'rgba(128, 102, 72, 0.18)';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 backdrop-blur-md"
      style={{ backgroundColor: glassBackdrop }}
      onClick={onClose}
    >
      <div
        className="animate-soft-in relative flex h-[86vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl shadow-2xl backdrop-blur-2xl"
        style={{
          backgroundColor: glassShellBg,
          border: `1px solid ${glassBorder}`,
          color: preset.textPrimary,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: `1px solid ${preset.surfaceBorder}` }}
        >
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-2xl"
              style={{ backgroundColor: preset.accentSoft, color: preset.accent }}
            >
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2
                className="text-xl font-bold leading-tight"
                style={{ fontFamily: preset.titleFont }}
              >
                钢琴大师心法馆 · Piano Pedagogy Atelier
              </h2>
              <p className="text-xs" style={{ color: preset.textMuted }}>
                系统提炼自学院派刻意练习、手型重力、穿指指法、节拍细分与视奏科学——每条技巧均可一键进入实战训练
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-xl transition hover:opacity-80 cursor-pointer"
            style={{ color: preset.textMuted }}
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Cards Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {TECHNIQUE_CARDS.map((card) => (
              <article
                key={card.id}
                className="flex flex-col overflow-hidden rounded-2xl transition hover:-translate-y-0.5"
                style={{
                  backgroundColor: glassCardBg,
                  border: `1px solid ${glassBorder}`,
                }}
              >
                {/* Illustrated Banner */}
                <div className="relative h-32 w-full shrink-0 overflow-hidden">
                  <img
                    src={card.artwork}
                    alt={card.title}
                    className="h-full w-full object-cover object-center"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background: 'linear-gradient(180deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.22) 100%)',
                    }}
                  />
                  <span
                    className="absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold text-white backdrop-blur-md"
                    style={{ backgroundColor: `${card.accentColor}DD` }}
                  >
                    {card.category}
                  </span>
                </div>

                {/* Body */}
                <div className="flex flex-1 flex-col px-5 pt-4 pb-5">
                  <h3
                    className="text-lg font-bold leading-snug"
                    style={{ fontFamily: preset.titleFont }}
                  >
                    {card.title}
                  </h3>
                  <div className="text-[11px] italic mb-2" style={{ color: preset.textMuted }}>
                    {card.titleEn}
                  </div>

                  <p className="text-xs leading-relaxed mb-3" style={{ color: preset.textSecondary }}>
                    {card.summary}
                  </p>

                  {/* Key Principles */}
                  <ul className="space-y-1.5 mb-3.5 text-[11.5px] leading-relaxed">
                    {card.keyPrinciples.map((kp, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2
                          className="h-3.5 w-3.5 shrink-0 mt-0.5"
                          style={{ color: card.accentColor }}
                        />
                        <span>{kp}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Common Mistake */}
                  <div
                    className="mb-3 rounded-xl px-3 py-2 text-[11px] leading-relaxed"
                    style={{
                      backgroundColor: 'rgba(217, 91, 67, 0.09)',
                      border: '1px solid rgba(217, 91, 67, 0.22)',
                      color: preset.textSecondary,
                    }}
                  >
                    <span className="inline-flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400 mr-1">
                      <AlertTriangle className="h-3 w-3" />
                      常见误区：
                    </span>
                    {card.commonMistake}
                  </div>

                  {/* Pro Tip + Deep-Link Action Button */}
                  <div className="mt-auto pt-2 flex flex-col gap-2.5">
                    <div className="flex items-start gap-1.5 text-[11px]" style={{ color: preset.textSecondary }}>
                      <Sparkles className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: preset.accent }} />
                      <span>{card.proTip}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onApplyTechniqueAction(card);
                        onClose();
                      }}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-92 cursor-pointer"
                      style={{ backgroundColor: card.accentColor }}
                    >
                      <span>{card.actionLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
