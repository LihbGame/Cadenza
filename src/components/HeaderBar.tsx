import React, { useEffect, useRef, useState } from 'react';
import { PresetId, Score } from '../types/music';
import { PRESET_LIST, VisualPreset } from '../themes/presets';
import { pianoEngine } from '../audio/pianoEngine';
import { MidiConnectionState } from '../midi/webMidi';
import {
  BookOpen,
  Compass,
  Copy,
  Heart,
  Library,
  Minus,
  Palette,
  Piano,
  Sparkles,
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

// Live delicate acoustic harmonic wave visualizer (throttled to ~20fps active / ~6fps idle to save CPU!)
const AcousticWavePill = React.memo(function AcousticWavePill({ preset }: { preset: VisualPreset }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let raf = 0;
    let lastDraw = 0;
    const data = new Uint8Array(64);

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const analyser = pianoEngine.getAnalyser();
      const minInterval = analyser ? 50 : 160; // 20fps max when audio exists, 6fps idle
      if (now - lastDraw < minInterval) return;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let energy = 0;
      if (analyser) {
        analyser.getByteTimeDomainData(data);
        for (let i = 0; i < data.length; i++) {
          energy += Math.abs(data[i] - 128);
        }
      }
      // When silent, breathe gently at ~8fps instead of 20fps
      if (energy <= 14 && now - lastDraw < 125) return;
      lastDraw = now;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = energy > 18 ? preset.accent : preset.textMuted;
      ctx.globalAlpha = energy > 18 ? 0.95 : 0.45;
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();

      if (analyser && energy > 14) {
        const slice = w / (data.length - 1);
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128;
          const y = h / 2 + v * (h * 0.46);
          if (i === 0) ctx.moveTo(0, y);
          else ctx.lineTo(i * slice, y);
        }
      } else {
        const t = now / 1100;
        for (let x = 0; x <= w; x += 4) {
          const env = Math.sin((x / w) * Math.PI);
          const y = h / 2 + Math.sin(x * 0.18 + t) * 2.1 * env;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [preset]);

  return (
    <canvas
      ref={canvasRef}
      width={68}
      height={20}
      className="hidden xl:block opacity-90"
      title="实时钢琴声波共鸣"
    />
  );
});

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

  return (
    <header
      onDoubleClick={(e) => {
        if (desktop && (e.target as HTMLElement).closest('.app-no-drag') === null) {
          void desktop.toggleMaximize();
        }
      }}
      className="app-drag relative z-30 flex items-center justify-between gap-3 px-4 py-2 backdrop-blur-xl transition-colors duration-300"
      style={{
        backgroundColor: preset.surface,
        borderBottom: `1px solid ${preset.surfaceBorder}`,
      }}
    >
      {/* Left: Brand Identity & Current Piece Switcher */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2.5 shrink-0">
          <img
            src="./icon.png"
            alt="Cadenza"
            className="h-8 w-8 rounded-lg shadow-sm object-cover"
          />
          <div className="leading-none">
            <div
              className="text-lg font-bold tracking-wide"
              style={{ fontFamily: preset.titleFont, color: preset.textPrimary }}
            >
              Cadenza
            </div>
            <div
              className="mt-0.5 text-[9.5px] tracking-[0.2em] uppercase"
              style={{ color: preset.textMuted }}
            >
              Piano Atelier
            </div>
          </div>
        </div>

        <div className="hidden sm:block h-6 w-px opacity-25" style={{ backgroundColor: preset.textMuted }} />

        {/* Current Score Quick Picker */}
        <div className="app-no-drag flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={onOpenLibrary}
            className="group flex max-w-[240px] sm:max-w-[280px] items-center gap-2 rounded-xl px-3 py-1.5 text-left transition hover:scale-[1.01] cursor-pointer min-w-0"
            style={{
              backgroundColor: preset.accentSoft,
              border: `1px solid ${preset.surfaceBorder}`,
            }}
            title="点击打开乐谱收藏馆与导入中心 (Ctrl+O)"
          >
            <div className="min-w-0">
              <div
                className="truncate text-xs sm:text-sm font-semibold leading-tight"
                style={{ color: preset.textPrimary }}
              >
                {score.title}
              </div>
              <div className="truncate text-[10.5px]" style={{ color: preset.textSecondary }}>
                {score.composer} · {score.grade}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onToggleFavorite}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition hover:scale-105 cursor-pointer"
            style={{
              backgroundColor: isFavorite ? 'rgba(220, 68, 92, 0.12)' : 'transparent',
              color: isFavorite ? '#D94362' : preset.textMuted,
              border: `1px solid ${preset.surfaceBorder}`,
            }}
            title={isFavorite ? '已收藏到我的乐谱' : '收藏这首乐谱'}
          >
            <Heart className="h-3.5 w-3.5" fill={isFavorite ? 'currentColor' : 'none'} />
          </button>
        </div>

        <AcousticWavePill preset={preset} />
      </div>

      {/* Right: Quick Theme Swatches + Studio Module Buttons + Native Window Controls */}
      <div className="app-no-drag flex items-center gap-2 shrink-0">
        {/* Instant 5-Preset Swatch Switcher */}
        <div
          className="hidden lg:flex items-center gap-1 rounded-full px-2 py-1"
          style={{
            backgroundColor: preset.isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.035)',
            border: `1px solid ${preset.surfaceBorder}`,
          }}
          title="一键切换乐谱与界面美学预设"
        >
          {PRESET_LIST.map((item) => {
            const selected = item.id === preset.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectPreset(item.id)}
                className="relative h-5 w-5 rounded-full transition-transform hover:scale-115 cursor-pointer"
                style={{
                  background: `linear-gradient(135deg, ${item.swatch[0]} 45%, ${item.swatch[2]} 100%)`,
                  boxShadow: selected
                    ? `0 0 0 2px ${preset.surfaceElevated}, 0 0 0 3.5px ${preset.accent}`
                    : 'inset 0 0 0 1px rgba(0,0,0,0.18)',
                }}
                title={`${item.name} (${item.nameEn})`}
              />
            );
          })}
        </div>

        {/* Navigation Actions */}
        <button
          type="button"
          onClick={onOpenLibrary}
          className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition hover:opacity-90 cursor-pointer"
          style={{
            backgroundColor: preset.surfaceElevated,
            border: `1px solid ${preset.surfaceBorder}`,
            color: preset.textPrimary,
          }}
        >
          <Library className="h-3.5 w-3.5" style={{ color: preset.accent }} />
          <span className="hidden md:inline">乐谱收藏馆</span>
        </button>

        <button
          type="button"
          onClick={onToggleBeautifier}
          className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition cursor-pointer"
          style={{
            backgroundColor: activePanel === 'beautifier' ? preset.accent : preset.surfaceElevated,
            border: `1px solid ${activePanel === 'beautifier' ? preset.accent : preset.surfaceBorder}`,
            color: activePanel === 'beautifier' ? preset.accentContrast : preset.textPrimary,
          }}
        >
          <Palette className="h-3.5 w-3.5" />
          <span className="hidden md:inline">乐谱美化</span>
        </button>

        <button
          type="button"
          onClick={onToggleLab}
          className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition cursor-pointer"
          style={{
            backgroundColor: activePanel === 'lab' ? preset.accent : preset.surfaceElevated,
            border: `1px solid ${activePanel === 'lab' ? preset.accent : preset.surfaceBorder}`,
            color: activePanel === 'lab' ? preset.accentContrast : preset.textPrimary,
          }}
        >
          <Compass className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">练琴实验室</span>
        </button>

        <button
          type="button"
          onClick={onOpenTechniques}
          className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition hover:scale-[1.02] cursor-pointer"
          style={{
            backgroundColor: preset.accentSoft,
            border: `1px solid ${preset.surfaceBorder}`,
            color: preset.accent,
          }}
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">弹琴心法</span>
        </button>

        {/* MIDI Connection Status Chip */}
        <div
          className="hidden xl:inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px]"
          style={{
            backgroundColor: midiState.connected ? 'rgba(46, 150, 104, 0.14)' : 'transparent',
            border: `1px solid ${midiState.connected ? 'rgba(46, 150, 104, 0.4)' : preset.surfaceBorder}`,
            color: midiState.connected ? '#2C8C68' : preset.textMuted,
          }}
          title={
            midiState.connected
              ? `已连接 MIDI 键盘: ${midiState.deviceNames.join(', ')}`
              : '支持即插即用 USB/蓝牙 MIDI 键盘，或直接使用电脑键盘 Z-M / Q-P 弹奏'
          }
        >
          {midiState.connected ? <Usb className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
          <span>{midiState.connected ? midiState.deviceNames[0] : '键盘/MIDI 就绪'}</span>
        </div>

        {/* Native Frameless Desktop Window Controls (visible only inside Electron App) */}
        {desktop && (
          <div
            className="ml-1 flex items-center gap-0.5 pl-2"
            style={{ borderLeft: `1px solid ${preset.surfaceBorder}` }}
          >
            <button
              type="button"
              onClick={() => void desktop.minimize()}
              className="flex h-7 w-7 items-center justify-center rounded-lg transition hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
              style={{ color: preset.textSecondary }}
              title="最小化"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => void desktop.toggleMaximize()}
              className="flex h-7 w-7 items-center justify-center rounded-lg transition hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
              style={{ color: preset.textSecondary }}
              title={isMaximized ? '还原窗口' : '最大化窗口'}
            >
              {isMaximized ? <Copy className="h-3 w-3" /> : <Square className="h-3 w-3" />}
            </button>
            <button
              type="button"
              onClick={() => void desktop.close()}
              className="flex h-7 w-7 items-center justify-center rounded-lg transition hover:bg-rose-500 hover:text-white cursor-pointer"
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
