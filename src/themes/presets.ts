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
  // Translucent frosted glass layers (modals, popovers, drawers)
  glassBackdrop: string;
  glassShell: string;
  glassSidebar: string;
  glassCard: string;
  glassControl: string;
  // Sheet music colors
  paperBg: string;
  paperEdge: string;
  paperShadow: string;
  staffLine: string;
  barLine: string;
  inkPrimary: string;
  inkSecondary: string;
  // Voice / hand colors (used on sheet, falling notes, and piano keys)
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
  // Piano cabinet, felt, keybed & keys
  pianoWoodTop: string;
  pianoWoodBottom: string;
  pianoFallboardText: string;
  pianoFallboardMuted: string;
  pianoInlayColor: string;
  feltStrip: string;
  feltStripBottom: string;
  keybedBg: string;
  whiteKeyBg: string;
  whiteKeyGradient: string;
  whiteKeyBorder: string;
  blackKeyGradient: string;
  waterfallBg: string;
  // Surface textures & UI chrome vars
  grainColor: string;
  grainColorSoft: string;
  scrollbarThumb: string;
  scrollbarHover: string;
  sliderTrack: string;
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
    appBgGradient:
      'radial-gradient(circle at 12% 8%, rgba(212,163,89,0.14), transparent 46%), radial-gradient(circle at 88% 12%, rgba(47,107,136,0.09), transparent 42%), #F4EFE6',
    surface: 'rgba(255, 252, 246, 0.86)',
    surfaceElevated: '#FFFDF9',
    surfaceBorder: 'rgba(120, 96, 68, 0.16)',
    textPrimary: '#231D18',
    textSecondary: '#5B4F43',
    textMuted: '#8D7F70',
    accent: '#B87D2E',
    accentSoft: 'rgba(184, 125, 46, 0.12)',
    accentContrast: '#FFFDF8',
    glassBackdrop: 'rgba(32, 24, 16, 0.22)',
    glassShell: 'rgba(252, 248, 240, 0.84)',
    glassSidebar: 'rgba(244, 238, 226, 0.62)',
    glassCard: 'rgba(255, 253, 248, 0.78)',
    glassControl: 'rgba(255, 252, 245, 0.72)',
    paperBg: '#FCF9F1',
    paperEdge: '#E8DEC8',
    paperShadow: '0 20px 48px -20px rgba(68, 48, 22, 0.20), 0 2px 10px rgba(68, 48, 22, 0.06)',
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
    pianoWoodTop: '#3C2A1E',
    pianoWoodBottom: '#231710',
    pianoFallboardText: '#FBF2E3',
    pianoFallboardMuted: 'rgba(251, 242, 227, 0.64)',
    pianoInlayColor: '#E5C38A',
    feltStrip: '#9A2630',
    feltStripBottom: '#521117',
    keybedBg: '#19110C',
    whiteKeyBg: '#FAF7F0',
    whiteKeyGradient: 'linear-gradient(180deg, #F3EEE4 0%, #FFFDF9 12%, #FAF6EE 88%, #E7E0D3 100%)',
    whiteKeyBorder: 'rgba(48, 36, 24, 0.22)',
    blackKeyGradient: 'linear-gradient(180deg, #332922 0%, #1B1512 78%, #342B24 94%, #120E0B 100%)',
    waterfallBg: 'linear-gradient(180deg, #271E17 0%, #3A2C20 100%)',
    grainColor: 'rgba(120, 102, 82, 0.12)',
    grainColorSoft: 'rgba(120, 102, 82, 0.06)',
    scrollbarThumb: 'rgba(130, 108, 84, 0.30)',
    scrollbarHover: 'rgba(130, 108, 84, 0.52)',
    sliderTrack: 'rgba(120, 96, 68, 0.22)',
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
    appBgGradient:
      'radial-gradient(circle at 18% 12%, rgba(240,184,90,0.13), transparent 44%), radial-gradient(circle at 82% 16%, rgba(86,185,234,0.14), transparent 46%), #090D18',
    surface: 'rgba(18, 25, 42, 0.84)',
    surfaceElevated: '#161F35',
    surfaceBorder: 'rgba(186, 206, 245, 0.14)',
    textPrimary: '#F3EEE3',
    textSecondary: '#B5C0D6',
    textMuted: '#7886A3',
    accent: '#F0B85A',
    accentSoft: 'rgba(240, 184, 90, 0.15)',
    accentContrast: '#121622',
    glassBackdrop: 'rgba(5, 8, 18, 0.46)',
    glassShell: 'rgba(14, 21, 38, 0.82)',
    glassSidebar: 'rgba(10, 15, 29, 0.58)',
    glassCard: 'rgba(22, 32, 55, 0.72)',
    glassControl: 'rgba(255, 255, 255, 0.08)',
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
    pianoWoodTop: '#16223D',
    pianoWoodBottom: '#0A1020',
    pianoFallboardText: '#ECF2FF',
    pianoFallboardMuted: 'rgba(196, 212, 245, 0.64)',
    pianoInlayColor: '#98BAFA',
    feltStrip: '#285296',
    feltStripBottom: '#12264A',
    keybedBg: '#060A14',
    whiteKeyBg: '#EEF2FA',
    whiteKeyGradient: 'linear-gradient(180deg, #E3E9F5 0%, #F7F9FE 12%, #EDF1FA 88%, #D6DEEE 100%)',
    whiteKeyBorder: 'rgba(18, 28, 52, 0.28)',
    blackKeyGradient: 'linear-gradient(180deg, #212C48 0%, #0E1526 78%, #222F4D 94%, #080C17 100%)',
    waterfallBg: 'linear-gradient(180deg, #060B1A 0%, #122042 100%)',
    grainColor: 'rgba(186, 206, 245, 0.09)',
    grainColorSoft: 'rgba(186, 206, 245, 0.04)',
    scrollbarThumb: 'rgba(154, 178, 224, 0.28)',
    scrollbarHover: 'rgba(154, 178, 224, 0.50)',
    sliderTrack: 'rgba(186, 206, 245, 0.22)',
    titleFont: '"Cormorant Garamond", "Noto Serif SC", Georgia, serif',
    paperTextureOpacity: 0.22,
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
    appBgGradient:
      'radial-gradient(circle at 14% 10%, rgba(58,122,99,0.12), transparent 45%), radial-gradient(circle at 86% 18%, rgba(201,112,79,0.10), transparent 45%), #EAEFE8',
    surface: 'rgba(247, 251, 246, 0.88)',
    surfaceElevated: '#FBFDFB',
    surfaceBorder: 'rgba(42, 74, 58, 0.15)',
    textPrimary: '#1E2F27',
    textSecondary: '#4E655A',
    textMuted: '#7E9489',
    accent: '#39775F',
    accentSoft: 'rgba(57, 119, 95, 0.13)',
    accentContrast: '#F9FCF9',
    glassBackdrop: 'rgba(20, 38, 30, 0.20)',
    glassShell: 'rgba(245, 250, 244, 0.84)',
    glassSidebar: 'rgba(232, 241, 232, 0.62)',
    glassCard: 'rgba(251, 254, 250, 0.78)',
    glassControl: 'rgba(255, 255, 255, 0.72)',
    paperBg: '#F9FBF7',
    paperEdge: '#D5E1D6',
    paperShadow: '0 20px 46px -20px rgba(32, 62, 48, 0.18), 0 2px 10px rgba(32, 62, 48, 0.05)',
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
    pianoWoodTop: '#263F34',
    pianoWoodBottom: '#162720',
    pianoFallboardText: '#ECF6F0',
    pianoFallboardMuted: 'rgba(220, 240, 229, 0.65)',
    pianoInlayColor: '#9FD3BA',
    feltStrip: '#367A63',
    feltStripBottom: '#1A4234',
    keybedBg: '#101D17',
    whiteKeyBg: '#F6FAF5',
    whiteKeyGradient: 'linear-gradient(180deg, #EDF3EC 0%, #FCFEFB 12%, #F5F9F4 88%, #DFE9DF 100%)',
    whiteKeyBorder: 'rgba(28, 52, 41, 0.22)',
    blackKeyGradient: 'linear-gradient(180deg, #25362E 0%, #131E19 78%, #263930 94%, #0C1410 100%)',
    waterfallBg: 'linear-gradient(180deg, #172C24 0%, #244337 100%)',
    grainColor: 'rgba(57, 94, 76, 0.11)',
    grainColorSoft: 'rgba(57, 94, 76, 0.05)',
    scrollbarThumb: 'rgba(58, 102, 82, 0.28)',
    scrollbarHover: 'rgba(58, 102, 82, 0.48)',
    sliderTrack: 'rgba(42, 74, 58, 0.20)',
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
    appBgGradient:
      'radial-gradient(circle at 16% 10%, rgba(217,107,132,0.14), transparent 46%), radial-gradient(circle at 86% 12%, rgba(110,99,168,0.13), transparent 46%), #F9F0F2',
    surface: 'rgba(255, 249, 251, 0.88)',
    surfaceElevated: '#FFFCFD',
    surfaceBorder: 'rgba(126, 76, 102, 0.15)',
    textPrimary: '#2F1F2B',
    textSecondary: '#6A5163',
    textMuted: '#9B8294',
    accent: '#CA5B77',
    accentSoft: 'rgba(202, 91, 119, 0.12)',
    accentContrast: '#FFF9FB',
    glassBackdrop: 'rgba(48, 24, 38, 0.20)',
    glassShell: 'rgba(255, 246, 249, 0.84)',
    glassSidebar: 'rgba(248, 234, 240, 0.62)',
    glassCard: 'rgba(255, 251, 253, 0.78)',
    glassControl: 'rgba(255, 255, 255, 0.74)',
    paperBg: '#FFFBFB',
    paperEdge: '#EED9DF',
    paperShadow: '0 20px 48px -18px rgba(122, 54, 80, 0.17), 0 2px 10px rgba(122, 54, 80, 0.05)',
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
    pianoWoodTop: '#4A2B3D',
    pianoWoodBottom: '#2D1825',
    pianoFallboardText: '#FFF0F5',
    pianoFallboardMuted: 'rgba(255, 224, 236, 0.68)',
    pianoInlayColor: '#F3B4CA',
    feltStrip: '#C84E74',
    feltStripBottom: '#72233D',
    keybedBg: '#1F111A',
    whiteKeyBg: '#FFF9FB',
    whiteKeyGradient: 'linear-gradient(180deg, #F8EEF2 0%, #FFFFFF 12%, #FEF8FA 88%, #EFE0E6 100%)',
    whiteKeyBorder: 'rgba(76, 42, 62, 0.20)',
    blackKeyGradient: 'linear-gradient(180deg, #3A2433 0%, #1F121B 78%, #3B2534 94%, #140B11 100%)',
    waterfallBg: 'linear-gradient(180deg, #321D2D 0%, #4A2B42 100%)',
    grainColor: 'rgba(148, 86, 114, 0.10)',
    grainColorSoft: 'rgba(148, 86, 114, 0.05)',
    scrollbarThumb: 'rgba(158, 92, 120, 0.28)',
    scrollbarHover: 'rgba(158, 92, 120, 0.48)',
    sliderTrack: 'rgba(126, 76, 102, 0.20)',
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
    glassBackdrop: 'rgba(15, 23, 42, 0.22)',
    glassShell: 'rgba(255, 255, 255, 0.90)',
    glassSidebar: 'rgba(243, 244, 247, 0.78)',
    glassCard: 'rgba(255, 255, 255, 0.88)',
    glassControl: 'rgba(244, 246, 249, 0.90)',
    paperBg: '#FFFFFF',
    paperEdge: '#DDE2EA',
    paperShadow: '0 16px 38px -18px rgba(15, 23, 42, 0.16), 0 1px 4px rgba(15, 23, 42, 0.06)',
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
    pianoWoodTop: '#1D222C',
    pianoWoodBottom: '#101319',
    pianoFallboardText: '#F8FAFC',
    pianoFallboardMuted: 'rgba(203, 213, 225, 0.65)',
    pianoInlayColor: '#94A3B8',
    feltStrip: '#E04826',
    feltStripBottom: '#8C2310',
    keybedBg: '#0C0E13',
    whiteKeyBg: '#FFFFFF',
    whiteKeyGradient: 'linear-gradient(180deg, #F4F6F9 0%, #FFFFFF 12%, #FFFFFF 88%, #E6EAF0 100%)',
    whiteKeyBorder: 'rgba(15, 23, 42, 0.22)',
    blackKeyGradient: 'linear-gradient(180deg, #272B35 0%, #111319 78%, #252A34 94%, #090B0E 100%)',
    waterfallBg: 'linear-gradient(180deg, #171B24 0%, #242B3A 100%)',
    grainColor: 'rgba(17, 24, 39, 0.06)',
    grainColorSoft: 'rgba(17, 24, 39, 0.03)',
    scrollbarThumb: 'rgba(71, 85, 105, 0.28)',
    scrollbarHover: 'rgba(71, 85, 105, 0.50)',
    sliderTrack: 'rgba(17, 24, 39, 0.18)',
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
