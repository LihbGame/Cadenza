import React, { useEffect, useState } from 'react';
import { PresetId, Score } from '../types/music';
import { PRESET_LIST, VisualPreset } from '../themes/presets';
import { MidiConnectionState } from '../midi/webMidi';
import {
  BookOpen,
  ChevronDown,
  Compass,
  Copy,
  Heart,
  Library,
  Minus,
  Palette,
  Square,
  Usb,
  X,
} from 'lucide-react';

interface HeaderBarProps {
  score: Score;
  preset: VisualPreset;
  isFavorite: boolean;
  midiState: MidiConnectionState;
  activePanel: 'none' | 'beautifier' | 'lab';
  onSelectPreset: (id: PresetId) => void;
  onToggleFavorite: () => void;
  onOpenLibrary: () => void;
  onToggleBeautifier: () => void;
  onToggleLab: () => void;
  onOpenTechniques: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = React.memo(({
  score,
  preset,
  isFavorite,
  midiState,
  activePanel,
  onSelectPreset,
  onToggleFavorite,
  onOpenLibrary,
  onToggleBeautifier,
  onToggleLab,
  onOpenTechniques,
}) => {
  const desktop = typeof window !== 'undefined' ? window.cadenzaDesktop : undefined;
  const [isMaximized, setIsMaximized] = useState(false);

  useEffect(() => {
    if (!desktop) return;
    void desktop.isMaximized().then(setIsMaximized);
    return desktop.onMaximizeChanged(setIsMaximized);
  }, [desktop]);

  const winBtnHover = preset.isDark ? 'hover:bg-white/10' : 'hover:bg-black/8';
  const subtlePillBg = preset.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)';

  const favoriteHeartColor =
    preset.id === 'sakura'
      ? preset.accent
      : preset.id === 'bauhaus'
        ? preset.rhColor
        : preset.guideColor;

  return (
    <header
      onDoubleClick={(e) => {
        if (desktop && (e.target as HTMLElement).closest('.app-no-drag') === null) {
          void desktop.toggleMaximize();
        }
      }}
      className="app-drag relative z-30 flex items-center justify-between gap-3 px-4 py-1.5 backdrop-blur-xl"
      style={{
        backgroundColor: preset.surface,
        borderBottom: `1px solid ${preset.surfaceBorder}`,
      }}
    >
      {/* Left: Minimal Brand + Unified Score Picker */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="flex items-center gap-2 shrink-0">
          <img
            src="./icon.png"
            alt="Cadenza"
            className="h-6 w-6 rounded-md shadow-xs object-cover"
          />
          <span
            className="text-base font-bold tracking-wide leading-none"
            style={{ fontFamily: preset.titleFont, color: preset.textPrimary }}
          >
            Cadenza
          </span>
        </div>

        <div
          className="hidden sm:block h-4 w-px shrink-0 opacity-30"
          style={{ backgroundColor: preset.textMuted }}
        />

        {/* Single-line Unified Score Library Switcher */}
        <div className="app-no-drag flex items-center gap-1 min-w-0">
          <button
            type="button"
            onClick={onOpenLibrary}
            className="group flex max-w-[230px] sm:max-w-[300px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-left transition-transform hover:scale-[1.01] cursor-pointer min-w-0"
            style={{
              backgroundColor: preset.accentSoft,
              border: `1px solid ${preset.surfaceBorder}`,
            }}
            title={`${score.title} · ${score.composer}（点击打开乐谱收藏馆 Ctrl+O）`}
          >
            <Library className="h-3.5 w-3.5 shrink-0" style={{ color: preset.accent }} />
            <span
              className="truncate text-xs font-semibold leading-none"
              style={{ color: preset.textPrimary }}
            >
              {score.title}
            </span>
            <ChevronDown
              className="h-3 w-3 shrink-0 opacity-55"
              style={{ color: preset.textSecondary }}
            />
          </button>

          <button
            type="button"
            onClick={onToggleFavorite}
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg cursor-pointer ${winBtnHover}`}
            style={{
              color: isFavorite ? favoriteHeartColor : preset.textMuted,
            }}
            title={isFavorite ? '已收藏到我的乐谱' : '收藏这首乐谱'}
          >
            <Heart className="h-3.5 w-3.5" fill={isFavorite ? 'currentColor' : 'none'} />
          </button>

          {/* Show MIDI chip only when hardware MIDI is actually connected */}
          {midiState.connected && (
            <div
              className="hidden xl:inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium"
              style={{
                backgroundColor: `${preset.userColor}1F`,
                border: `1px solid ${preset.userColor}55`,
                color: preset.userColor,
              }}
              title={`已连接 MIDI 键盘: ${midiState.deviceNames.join(', ')}`}
            >
              <Usb className="h-3 w-3" />
              <span className="max-w-[110px] truncate">{midiState.deviceNames[0]}</span>
            </div>
          )}
        </div>
      </div>

      {/* Right: Instant 5-Theme Swatches + 3 Clean Studio Tools + Window Controls */}
      <div className="app-no-drag flex items-center gap-1.5 shrink-0">
        {/* Always-reachable 5-Preset Swatch Switcher */}
        <div
          className="flex items-center gap-1.5 rounded-full px-2 py-1"
          style={{
            backgroundColor: subtlePillBg,
            border: `1px solid ${preset.surfaceBorder}`,
          }}
          title="一键整齐切换乐谱与全局美学风格"
        >
          {PRESET_LIST.map((item) => {
            const selected = item.id === preset.id;
            const favoriteHeartColor =
    preset.id === 'sakura'
      ? preset.accent
      : preset.id === 'bauhaus'
        ? preset.rhColor
        : preset.guideColor;

  return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectPreset(item.id)}
                className="relative h-4 w-4 rounded-full transition-transform hover:scale-115 cursor-pointer"
                style={{
                  background: `linear-gradient(135deg, ${item.swatch[0]} 44%, ${item.accent} 100%)`,
                  boxShadow: selected
                    ? `0 0 0 1.5px ${preset.surfaceElevated}, 0 0 0 3px ${preset.accent}`
                    : 'inset 0 0 0 1px rgba(0,0,0,0.18)',
                }}
                title={`${item.name} (${item.nameEn})`}
              />
            );
          })}
        </div>

        <div
          className="hidden sm:block h-4 w-px mx-0.5 opacity-25"
          style={{ backgroundColor: preset.textMuted }}
        />

        {/* 3 Distinct, Non-Redundant Studio Actions */}
        <button
          type="button"
          onClick={onToggleBeautifier}
          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer ${
            activePanel === 'beautifier' ? '' : winBtnHover
          }`}
          style={{
            backgroundColor: activePanel === 'beautifier' ? preset.accent : 'transparent',
            color: activePanel === 'beautifier' ? preset.accentContrast : preset.textSecondary,
          }}
          title="乐谱美化与排版设置"
        >
          <Palette className="h-3.5 w-3.5" />
          <span className="hidden md:inline">美化</span>
        </button>

        <button
          type="button"
          onClick={onToggleLab}
          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer ${
            activePanel === 'lab' ? '' : winBtnHover
          }`}
          style={{
            backgroundColor: activePanel === 'lab' ? preset.accent : 'transparent',
            color: activePanel === 'lab' ? preset.accentContrast : preset.textSecondary,
          }}
          title="练琴实验室：节拍器 / 视奏 / 音阶 / 手账"
        >
          <Compass className="h-3.5 w-3.5" />
          <span className="hidden md:inline">实验室</span>
        </button>

        <button
          type="button"
          onClick={onOpenTechniques}
          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer ${winBtnHover}`}
          style={{
            color: preset.textSecondary,
          }}
          title="钢琴大师心法馆"
        >
          <BookOpen className="h-3.5 w-3.5" style={{ color: preset.accent }} />
          <span className="hidden md:inline">心法</span>
        </button>

        {/* Native Frameless Desktop Window Controls */}
        {desktop && (
          <div
            className="ml-1 flex items-center gap-0.5 pl-1.5"
            style={{ borderLeft: `1px solid ${preset.surfaceBorder}` }}
          >
            <button
              type="button"
              onClick={() => void desktop.minimize()}
              className={`flex h-7 w-7 items-center justify-center rounded-lg cursor-pointer ${winBtnHover}`}
              style={{ color: preset.textSecondary }}
              title="最小化"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => void desktop.toggleMaximize()}
              className={`flex h-7 w-7 items-center justify-center rounded-lg cursor-pointer ${winBtnHover}`}
              style={{ color: preset.textSecondary }}
              title={isMaximized ? '还原窗口' : '最大化窗口'}
            >
              {isMaximized ? <Copy className="h-3 w-3" /> : <Square className="h-3 w-3" />}
            </button>
            <button
              type="button"
              onClick={() => void desktop.close()}
              className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-rose-500 hover:text-white cursor-pointer"
              style={{ color: preset.textSecondary }}
              title="关闭 Cadenza"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
});
