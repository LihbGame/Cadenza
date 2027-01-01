import React from 'react';
import {
  BeautifierSettings,
  NoteLabelMode,
  NoteheadStyle,
} from '../types/music';
import { PRESET_LIST, VisualPreset } from '../themes/presets';
import { Check, Eye, Image as ImageIcon, Sparkles, Type, X, ZoomIn } from 'lucide-react';

interface ScoreBeautifierPanelProps {
  preset: VisualPreset;
  settings: BeautifierSettings;
  onChange: (next: BeautifierSettings) => void;
  onClose: () => void;
}

export const ScoreBeautifierPanel: React.FC<ScoreBeautifierPanelProps> = ({
  preset,
  settings,
  onChange,
  onClose,
}) => {
  const update = <K extends keyof BeautifierSettings>(key: K, value: BeautifierSettings[K]) => {
    onChange({ ...settings, [key]: value });
  };

  return (
    <aside
      className="animate-soft-in relative z-30 flex h-full w-80 shrink-0 flex-col overflow-hidden backdrop-blur-xl"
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
            <h2 className="text-sm font-semibold leading-tight">乐谱美学预设与排版</h2>
            <p className="text-[11px]" style={{ color: preset.textMuted }}>
              Score Beautifier Studio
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

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* 5 Visual Presets */}
        <section>
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide">精选美学预设</span>
            <span className="text-[10.5px]" style={{ color: preset.textMuted }}>
              5 套典藏视觉主题
            </span>
          </div>
          <div className="space-y-2.5">
            {PRESET_LIST.map((item) => {
              const active = settings.presetId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => update('presetId', item.id)}
                  className="group relative flex w-full items-center gap-3 overflow-hidden rounded-2xl p-2 text-left transition hover:scale-[1.01] cursor-pointer"
                  style={{
                    backgroundColor: active ? preset.accentSoft : preset.appBg,
                    border: `1.5px solid ${active ? preset.accent : preset.surfaceBorder}`,
                  }}
                >
                  <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-xl">
                    <img
                      src={item.artwork}
                      alt={item.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold truncate">{item.name}</span>
                      {active && (
                        <span
                          className="flex h-4 w-4 items-center justify-center rounded-full"
                          style={{ backgroundColor: preset.accent, color: preset.accentContrast }}
                        >
                          <Check className="h-2.5 w-2.5" />
                        </span>
                      )}
                    </div>
                    <div className="truncate text-[10.5px] mt-0.5" style={{ color: preset.textSecondary }}>
                      {item.tagline}
                    </div>
                    <div className="mt-1.5 flex items-center gap-1">
                      {item.swatch.map((hex, i) => (
                        <span
                          key={i}
                          className="h-2.5 w-4 rounded-full border border-black/15"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Notehead Style */}
        <section>
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold">
            <Eye className="h-3.5 w-3.5" style={{ color: preset.accent }} />
            音符视觉样式
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: 'hand-coded', label: '左右声部分色', sub: '清晰区分双手' },
                { id: 'classic', label: '古典雕版墨色', sub: '原版纸谱质感' },
                { id: 'petal', label: '花瓣诗意符头', sub: '灵动艺术雕版' },
                { id: 'pitch-rainbow', label: '七彩音高色阶', sub: '直觉识别音名' },
              ] as Array<{ id: NoteheadStyle; label: string; sub: string }>
            ).map((opt) => {
              const selected = settings.noteheadStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => update('noteheadStyle', opt.id)}
                  className="rounded-xl p-2 text-left transition cursor-pointer"
                  style={{
                    backgroundColor: selected ? preset.accentSoft : preset.appBg,
                    border: `1px solid ${selected ? preset.accent : preset.surfaceBorder}`,
                  }}
                >
                  <div className="text-xs font-semibold">{opt.label}</div>
                  <div className="text-[10px] mt-0.5" style={{ color: preset.textMuted }}>
                    {opt.sub}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Note Labels (Solfege / Jianpu / Pitch / None) */}
        <section>
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold">
            <Type className="h-3.5 w-3.5" style={{ color: preset.accent }} />
            辅助识谱标注
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {(
              [
                { id: 'none', label: '纯净' },
                { id: 'solfege', label: '唱名 Do' },
                { id: 'jianpu', label: '简谱 123' },
                { id: 'pitch', label: '音名 C4' },
              ] as Array<{ id: NoteLabelMode; label: string }>
            ).map((opt) => {
              const selected = settings.noteLabelMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => update('noteLabelMode', opt.id)}
                  className="rounded-lg py-1.5 text-[11px] font-medium transition cursor-pointer"
                  style={{
                    backgroundColor: selected ? preset.accent : preset.appBg,
                    color: selected ? preset.accentContrast : preset.textSecondary,
                    border: `1px solid ${selected ? preset.accent : preset.surfaceBorder}`,
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Layout & Zoom */}
        <section className="space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="flex items-center gap-1.5">
              <ZoomIn className="h-3.5 w-3.5" style={{ color: preset.accent }} />
              乐谱缩放比例
            </span>
            <span className="font-mono text-[11px]" style={{ color: preset.textSecondary }}>
              {Math.round(settings.zoom * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0.8}
            max={1.35}
            step={0.05}
            value={settings.zoom}
            onChange={(e) => update('zoom', parseFloat(e.target.value))}
            className="cadenza-slider w-full"
            style={{ color: preset.accent }}
          />

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs font-medium" style={{ color: preset.textSecondary }}>
              每行小节数
            </span>
            <div className="flex items-center gap-1">
              {(['auto', 2, 3, 4] as const).map((m) => (
                <button
                  key={String(m)}
                  type="button"
                  onClick={() => update('measuresPerLine', m)}
                  className="rounded-lg px-2.5 py-1 text-[11px] font-medium cursor-pointer"
                  style={{
                    backgroundColor: settings.measuresPerLine === m ? preset.accent : preset.appBg,
                    color: settings.measuresPerLine === m ? preset.accentContrast : preset.textSecondary,
                    border: `1px solid ${preset.surfaceBorder}`,
                  }}
                >
                  {m === 'auto' ? '智能' : `${m}小节`}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Engraving Detail Toggles */}
        <section className="space-y-2">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold">
            <ImageIcon className="h-3.5 w-3.5" style={{ color: preset.accent }} />
            雕版与艺术细节
          </div>
          {(
            [
              { key: 'showFingerings', label: '显示指法徽章 (1–5)' },
              { key: 'showDynamics', label: '显示力度记号 (p / mf / Ped.)' },
              { key: 'showMeasureNumbers', label: '显示小节编号' },
              { key: 'showArtworkVignette', label: '显示艺术插画页眉' },
              { key: 'showPaperTexture', label: '叠加古典棉纸纹理' },
            ] as const
          ).map((row) => (
            <label
              key={row.key}
              className="flex items-center justify-between rounded-xl px-3 py-2 text-xs cursor-pointer"
              style={{
                backgroundColor: preset.appBg,
                border: `1px solid ${preset.surfaceBorder}`,
              }}
            >
              <span>{row.label}</span>
              <input
                type="checkbox"
                checked={settings[row.key]}
                onChange={(e) => update(row.key, e.target.checked)}
                className="h-4 w-4 cursor-pointer"
                style={{ accentColor: preset.accent }}
              />
            </label>
          ))}
        </section>
      </div>
    </aside>
  );
};
