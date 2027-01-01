import React, { useEffect, useState } from 'react';
import { PianoTimbre } from '../types/music';
import { VisualPreset } from '../themes/presets';
import { PIANO_TIMBRES, pianoEngine, SampleLoadStatus } from '../audio/pianoEngine';
import { Check, ChevronDown, Sliders, Sparkles, Volume2 } from 'lucide-react';

interface TimbreSelectorProps {
  preset: VisualPreset;
  timbre: PianoTimbre;
  onChangeTimbre: (next: PianoTimbre) => void;
}

export const TimbreSelector: React.FC<TimbreSelectorProps> = ({
  preset,
  timbre,
  onChangeTimbre,
}) => {
  const [open, setOpen] = useState(false);
  const [volume, setVolume] = useState(() => Math.round(pianoEngine.getVolume() * 100));
  const [reverb, setReverb] = useState(() => Math.round(pianoEngine.getReverbMix() * 100));
  const [sampleStatus, setSampleStatus] = useState<SampleLoadStatus>(() => pianoEngine.getBankStatus());

  useEffect(() => {
    return pianoEngine.subscribeSampleStatus(setSampleStatus);
  }, []);

  const current = PIANO_TIMBRES.find((t) => t.id === timbre) ?? PIANO_TIMBRES[0];

  const glassBg = preset.glassShell;
  const glassCard = preset.glassCard;
  const glassBorder = preset.surfaceBorder;
  const meterTrackBg = preset.isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)';

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition hover:scale-[1.01] cursor-pointer"
        style={{
          backgroundColor: open ? preset.accentSoft : preset.surfaceElevated,
          border: `1px solid ${open ? preset.accent : preset.surfaceBorder}`,
          color: preset.textPrimary,
        }}
        title="切换 6 种专业钢琴音色与混响调校 (标准 A4=440Hz)"
      >
        <span
          className="h-2 w-2 rounded-full shrink-0"
          style={{ backgroundColor: current.accentColor }}
        />
        <Volume2 className="h-3.5 w-3.5 shrink-0" style={{ color: preset.accent }} />
        <span className="max-w-[100px] truncate">{current.name}</span>
        <ChevronDown className="h-3 w-3 opacity-65" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            className="animate-soft-in absolute bottom-12 right-0 z-50 w-[360px] sm:w-[410px] rounded-2xl p-4 shadow-2xl backdrop-blur-2xl"
            style={{
              backgroundColor: glassBg,
              border: `1px solid ${glassBorder}`,
              color: preset.textPrimary,
            }}
          >
            {/* Header */}
            <div className="mb-3 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <Sparkles className="h-3.5 w-3.5" style={{ color: preset.accent }} />
                  <span>钢琴音色工作室 · Timbre Studio</span>
                </div>
                <p className="mt-0.5 text-[10.5px] flex items-center gap-1.5" style={{ color: preset.textMuted }}>
                  <span
                    className="inline-block h-1.5 w-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: sampleStatus.ready ? '#22C55E' : preset.accent }}
                  />
                  <span>
                    {sampleStatus.ready
                      ? '真实立体声原声采样已就绪 · A4=440Hz · 点击试听'
                      : `正在加载真实原声采样 (${sampleStatus.loaded}/${sampleStatus.total})...`}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => pianoEngine.previewTimbre(timbre)}
                className="rounded-full px-2.5 py-1 text-[11px] font-semibold transition hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: preset.accentSoft, color: preset.accent }}
              >
                试听和弦
              </button>
            </div>

            {/* 6 Acoustic Piano Timbre Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[290px] overflow-y-auto pr-0.5">
              {PIANO_TIMBRES.map((item) => {
                const selected = item.id === timbre;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onChangeTimbre(item.id);
                      pianoEngine.previewTimbre(item.id);
                    }}
                    className="group flex flex-col rounded-xl p-2.5 text-left transition hover:-translate-y-0.5 cursor-pointer"
                    style={{
                      backgroundColor: selected ? preset.accentSoft : glassCard,
                      border: `1.5px solid ${selected ? item.accentColor : glassBorder}`,
                    }}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="flex items-center gap-1.5 text-xs font-bold">
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: item.accentColor }}
                        />
                        <span>{item.name}</span>
                      </span>
                      {selected && (
                        <span
                          className="flex h-4 w-4 items-center justify-center rounded-full text-white"
                          style={{ backgroundColor: item.accentColor }}
                        >
                          <Check className="h-2.5 w-2.5" />
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] italic mt-0.5" style={{ color: preset.textMuted }}>
                      {item.nameEn}
                    </div>
                    <p
                      className="mt-1 text-[10.5px] leading-snug"
                      style={{ color: preset.textSecondary }}
                    >
                      {item.subtitle}
                    </p>
                    {/* Tone bars */}
                    <div className="mt-2 grid grid-cols-2 gap-1.5 text-[9.5px]" style={{ color: preset.textMuted }}>
                      <div>
                        <div className="flex justify-between">
                          <span>温暖</span>
                          <span className="font-mono">{item.warmth}</span>
                        </div>
                        <div
                          className="mt-0.5 h-1 rounded-full overflow-hidden"
                          style={{ backgroundColor: meterTrackBg }}
                        >
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${item.warmth}%`, backgroundColor: item.accentColor }}
                          />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between">
                          <span>明亮</span>
                          <span className="font-mono">{item.brightness}</span>
                        </div>
                        <div
                          className="mt-0.5 h-1 rounded-full overflow-hidden"
                          style={{ backgroundColor: meterTrackBg }}
                        >
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${item.brightness}%`, backgroundColor: item.accentColor }}
                          />
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Volume & Concert Hall Reverb Sliders */}
            <div
              className="mt-3 grid grid-cols-2 gap-3 pt-3"
              style={{ borderTop: `1px solid ${glassBorder}` }}
            >
              <label className="space-y-1 text-[11px]" style={{ color: preset.textSecondary }}>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1">
                    <Volume2 className="h-3 w-3" /> 主音量
                  </span>
                  <span className="font-mono">{volume}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={volume}
                  onChange={(e) => {
                    const v = parseInt(e.target.value, 10);
                    setVolume(v);
                    pianoEngine.setVolume(v / 100);
                  }}
                  className="cadenza-slider w-full"
                  style={{ color: preset.accent }}
                />
              </label>

              <label className="space-y-1 text-[11px]" style={{ color: preset.textSecondary }}>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1">
                    <Sliders className="h-3 w-3" /> 音乐厅混响
                  </span>
                  <span className="font-mono">{reverb}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={70}
                  value={reverb}
                  onChange={(e) => {
                    const r = parseInt(e.target.value, 10);
                    setReverb(r);
                    pianoEngine.setReverbMix(r / 100);
                  }}
                  className="cadenza-slider w-full"
                  style={{ color: preset.accent }}
                />
              </label>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
