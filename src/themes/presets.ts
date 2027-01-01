import { PresetId, BeautifierSettings } from '../types/music';

export interface VisualPreset {
  id: PresetId;
  name: string;
  nameEn: string;
  tagline: string;
  isDark: boolean;
  artwork: string;
  swatch: [string, string, string, string];
  // App shell colors
  appBg: string;
  appBgGradient: string;
  surface: string;
  surfaceElevated: string;
  surfaceBorder: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentSoft: string;
  accentContrast: string;
  // Sheet music colors
  paperBg: string;
  paperEdge: string;
  paperShadow: string;
  staffLine: string;
  barLine: string;
  inkPrimary: string;
  inkSecondary: string;
  // Voice / hand colors (used on sheet, falling notes, and piano keys!)
  rhColor: string;
  rhGlow: string;
  lhColor: string;
  lhGlow: string;
  userColor: string;
  userGlow: string;
  guideColor: string;
  guideGlow: string;
  playheadColor: string;
  loopFill: string;
  loopBorder: string;
  // Piano cabinet finish
  pianoWoodTop: string;
  pianoWoodBottom: string;
  feltStrip: string;
  waterfallBg: string;
  // Typography
  titleFont: string;
  paperTextureOpacity: number;
}

export const VISUAL_PRESETS: Record<PresetId, VisualPreset> = {
  parchment: {
    id: 'parchment',
    name: '维也纳羊皮纸',
    nameEn: 'Conservatory Parchment',
    tagline: '典藏棉纸质感 · 温暖古典雕版美学',
    isDark: false,
    artwork: './art/hero-atelier.jpg',
    swatch: ['#FAF6EE', '#261F1A', '#C48B3B', '#2F6B88'],
    appBg: '#F4EFE6',
    appBgGradient: 'radial-gradient(circle at 12% 8%, rgba(212,163,89,0.14), transparent 46%), radial-gradient(circle at 88% 12%, rgba(47,107,136,0.09), transparent 42%), #F4EFE6',
    surface: 'rgba(255, 252, 246, 0.84)',
    surfaceElevated: '#FFFDF9',
    surfaceBorder: 'rgba(120, 96, 68, 0.16)',
    textPrimary: '#231D18',
    textSecondary: '#5B4F43',
    textMuted: '#8D7F70',
    accent: '#B87D2E',
    accentSoft: 'rgba(184, 125, 46, 0.12)',
    accentContrast: '#FFFDF8',
    paperBg: '#FCF9F1',
    paperEdge: '#E8DEC8',
    paperShadow: '0 22px 54px -20px rgba(68, 48, 22, 0.22), 0 2px 10px rgba(68, 48, 22, 0.06)',
    staffLine: 'rgba(54, 43, 33, 0.34)',
    barLine: 'rgba(42, 33, 25, 0.56)',
    inkPrimary: '#231C16',
    inkSecondary: '#736454',
    rhColor: '#C8772E',
    rhGlow: 'rgba(232, 146, 58, 0.65)',
    lhColor: '#2E6E8E',
    lhGlow: 'rgba(58, 146, 188, 0.6)',
    userColor: '#2C8C68',
    userGlow: 'rgba(46, 186, 134, 0.65)',
    guideColor: '#D95B43',
    guideGlow: 'rgba(217, 91, 67, 0.55)',
    playheadColor: '#C4832B',
    loopFill: 'rgba(196, 131, 43, 0.10)',
    loopBorder: 'rgba(196, 131, 43, 0.55)',
    pianoWoodTop: '#241B15',
    pianoWoodBottom: '#140F0C',
    feltStrip: '#8E232C',
    waterfallBg: 'linear-gradient(180deg, #1A1512 0%, #241D18 100%)',
    titleFont: '"Cormorant Garamond", "Noto Serif SC", Georgia, serif',
    paperTextureOpacity: 0.45,
  },

  nocturne: {
    id: 'nocturne',
    name: '月光夜曲',
    nameEn: 'Midnight Nocturne',
    tagline: '深邃星夜剧场 · 流金与冰蓝微光',
    isDark: true,
    artwork: './art/theme-nocturne.jpg',
    swatch: ['#0D1322', '#F2E7D0', '#F0B85A', '#56B9EA'],
    appBg: '#090D18',
    appBgGradient: 'radial-gradient(circle at 18% 12%, rgba(240,184,90,0.13), transparent 44%), radial-gradient(circle at 82% 16%, rgba(86,185,234,0.14), transparent 46%), #090D18',
    surface: 'rgba(18, 25, 42, 0.80)',
    surfaceElevated: '#161F35',
    surfaceBorder: 'rgba(186, 206, 245, 0.13)',
    textPrimary: '#F3EEE3',
    textSecondary: '#B5C0D6',
    textMuted: '#7886A3',
    accent: '#F0B85A',
    accentSoft: 'rgba(240, 184, 90, 0.15)',
    accentContrast: '#121622',
    paperBg: '#111829',
    paperEdge: 'rgba(170, 195, 240, 0.18)',
    paperShadow: '0 26px 65px -16px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255,255,255,0.06)',
    staffLine: 'rgba(218, 228, 248, 0.25)',
    barLine: 'rgba(225, 232, 248, 0.44)',
    inkPrimary: '#F5EFE2',
    inkSecondary: '#98A8C8',
    rhColor: '#F5BC5E',
    rhGlow: 'rgba(245, 188, 94, 0.82)',
    lhColor: '#54BDF2',
    lhGlow: 'rgba(84, 189, 242, 0.8)',
    userColor: '#5CE1A8',
    userGlow: 'rgba(92, 225, 168, 0.85)',
    guideColor: '#FF7D85',
    guideGlow: 'rgba(255, 125, 133, 0.78)',
    playheadColor: '#F5BC5E',
    loopFill: 'rgba(245, 188, 94, 0.11)',
    loopBorder: 'rgba(245, 188, 94, 0.65)',
    pianoWoodTop: '#141B2D',
    pianoWoodBottom: '#0A0E19',
    feltStrip: '#B83344',
    waterfallBg: 'linear-gradient(180deg, #070B14 0%, #10182B 100%)',
    titleFont: '"Cormorant Garamond", "Noto Serif SC", Georgia, serif',
    paperTextureOpacity: 0.18,
  },

  botanical: {
    id: 'botanical',
    name: '森屿手札',
    nameEn: 'Botanical Atelier',
    tagline: '莫兰迪鼠尾草绿 · 静谧自然手帐风',
    isDark: false,
    artwork: './art/theme-botanical.jpg',
    swatch: ['#EFF3EE', '#21332B', '#C9704F', '#3A7A63'],
    appBg: '#EAEFE8',
    appBgGradient: 'radial-gradient(circle at 14% 10%, rgba(58,122,99,0.12), transparent 45%), radial-gradient(circle at 86% 18%, rgba(201,112,79,0.10), transparent 45%), #EAEFE8',
    surface: 'rgba(249, 252, 248, 0.86)',
    surfaceElevated: '#FBFDFB',
    surfaceBorder: 'rgba(42, 74, 58, 0.15)',
    textPrimary: '#1E2F27',
    textSecondary: '#4E655A',
    textMuted: '#7E9489',
    accent: '#39775F',
    accentSoft: 'rgba(57, 119, 95, 0.13)',
    accentContrast: '#F9FCF9',
    paperBg: '#F9FBF7',
    paperEdge: '#D5E1D6',
    paperShadow: '0 22px 50px -20px rgba(32, 62, 48, 0.18), 0 2px 10px rgba(32, 62, 48, 0.05)',
    staffLine: 'rgba(38, 66, 54, 0.28)',
    barLine: 'rgba(33, 56, 46, 0.5)',
    inkPrimary: '#1D2E26',
    inkSecondary: '#5B7468',
    rhColor: '#C86D4B',
    rhGlow: 'rgba(218, 122, 82, 0.65)',
    lhColor: '#367A63',
    lhGlow: 'rgba(64, 152, 122, 0.62)',
    userColor: '#B88A2D',
    userGlow: 'rgba(216, 166, 56, 0.68)',
    guideColor: '#C44D56',
    guideGlow: 'rgba(196, 77, 86, 0.58)',
    playheadColor: '#C86D4B',
    loopFill: 'rgba(57, 119, 95, 0.10)',
    loopBorder: 'rgba(57, 119, 95, 0.55)',
    pianoWoodTop: '#1D2923',
    pianoWoodBottom: '#111915',
    feltStrip: '#9B3E3B',
    waterfallBg: 'linear-gradient(180deg, #131D18 0%, #1C2A23 100%)',
    titleFont: '"Cormorant Garamond", "Noto Serif SC", Georgia, serif',
    paperTextureOpacity: 0.35,
  },

  sakura: {
    id: 'sakura',
    name: '樱岚印象',
    nameEn: 'Sakura Impression',
    tagline: '德彪西式水彩诗意 · 柔粉与暮紫轻岚',
    isDark: false,
    artwork: './art/theme-sakura.jpg',
    swatch: ['#FDF6F7', '#352431', '#D96B84', '#6E63A8'],
    appBg: '#F9F0F2',
    appBgGradient: 'radial-gradient(circle at 16% 10%, rgba(217,107,132,0.14), transparent 46%), radial-gradient(circle at 86% 12%, rgba(110,99,168,0.13), transparent 46%), #F9F0F2',
    surface: 'rgba(255, 250, 252, 0.86)',
    surfaceElevated: '#FFFCFD',
    surfaceBorder: 'rgba(126, 76, 102, 0.14)',
    textPrimary: '#2F1F2B',
    textSecondary: '#6A5163',
    textMuted: '#9B8294',
    accent: '#CA5B77',
    accentSoft: 'rgba(202, 91, 119, 0.12)',
    accentContrast: '#FFF9FB',
    paperBg: '#FFFBFB',
    paperEdge: '#EED9DF',
    paperShadow: '0 22px 52px -18px rgba(122, 54, 80, 0.17), 0 2px 10px rgba(122, 54, 80, 0.05)',
    staffLine: 'rgba(72, 46, 66, 0.27)',
    barLine: 'rgba(64, 38, 58, 0.48)',
    inkPrimary: '#301F2C',
    inkSecondary: '#7B6073',
    rhColor: '#D65C7B',
    rhGlow: 'rgba(232, 112, 144, 0.68)',
    lhColor: '#6C62AD',
    lhGlow: 'rgba(128, 116, 206, 0.66)',
    userColor: '#2E9683',
    userGlow: 'rgba(56, 184, 160, 0.68)',
    guideColor: '#DE7B3B',
    guideGlow: 'rgba(222, 123, 59, 0.62)',
    playheadColor: '#D65C7B',
    loopFill: 'rgba(214, 92, 123, 0.09)',
    loopBorder: 'rgba(214, 92, 123, 0.55)',
    pianoWoodTop: '#291D26',
    pianoWoodBottom: '#171015',
    feltStrip: '#B84162',
    waterfallBg: 'linear-gradient(180deg, #1E151D 0%, #2B1E29 100%)',
    titleFont: '"Cormorant Garamond", "Noto Serif SC", Georgia, serif',
    paperTextureOpacity: 0.3,
  },

  bauhaus: {
    id: 'bauhaus',
    name: '包豪斯极简',
    nameEn: 'Bauhaus Studio',
    tagline: '高对比几何清晰排版 · 专为高效视奏设计',
    isDark: false,
    artwork: './art/technique-hands.jpg',
    swatch: ['#FFFFFF', '#111111', '#E04826', '#1F56C2'],
    appBg: '#F2F3F5',
    appBgGradient: 'linear-gradient(180deg, #F6F7F9 0%, #ECEEF2 100%)',
    surface: 'rgba(255, 255, 255, 0.94)',
    surfaceElevated: '#FFFFFF',
    surfaceBorder: 'rgba(17, 24, 39, 0.12)',
    textPrimary: '#111318',
    textSecondary: '#4B5563',
    textMuted: '#808A98',
    accent: '#1F56C2',
    accentSoft: 'rgba(31, 86, 194, 0.11)',
    accentContrast: '#FFFFFF',
    paperBg: '#FFFFFF',
    paperEdge: '#DDE2EA',
    paperShadow: '0 18px 42px -18px rgba(15, 23, 42, 0.16), 0 1px 4px rgba(15, 23, 42, 0.06)',
    staffLine: 'rgba(17, 24, 39, 0.32)',
    barLine: 'rgba(17, 24, 39, 0.65)',
    inkPrimary: '#101217',
    inkSecondary: '#5B6472',
    rhColor: '#E04826',
    rhGlow: 'rgba(235, 86, 52, 0.68)',
    lhColor: '#1F56C2',
    lhGlow: 'rgba(46, 114, 232, 0.65)',
    userColor: '#0E9F6E',
    userGlow: 'rgba(16, 185, 129, 0.68)',
    guideColor: '#D97706',
    guideGlow: 'rgba(245, 158, 11, 0.68)',
    playheadColor: '#E04826',
    loopFill: 'rgba(31, 86, 194, 0.09)',
    loopBorder: 'rgba(31, 86, 194, 0.62)',
    pianoWoodTop: '#16181E',
    pianoWoodBottom: '#0C0D11',
    feltStrip: '#D93829',
    waterfallBg: 'linear-gradient(180deg, #101319 0%, #191E28 100%)',
    titleFont: '"Plus Jakarta Sans", "Noto Sans SC", system-ui, sans-serif',
    paperTextureOpacity: 0,
  },
};

export const PRESET_LIST: VisualPreset[] = [
  VISUAL_PRESETS.parchment,
  VISUAL_PRESETS.nocturne,
  VISUAL_PRESETS.botanical,
  VISUAL_PRESETS.sakura,
  VISUAL_PRESETS.bauhaus,
];

export const DEFAULT_BEAUTIFIER_SETTINGS: BeautifierSettings = {
  presetId: 'parchment',
  zoom: 1,
  measuresPerLine: 'auto',
  showFingerings: true,
  noteLabelMode: 'solfege',
  noteheadStyle: 'hand-coded',
  showDynamics: true,
  showMeasureNumbers: true,
  showArtworkVignette: true,
  showPaperTexture: true,
};
