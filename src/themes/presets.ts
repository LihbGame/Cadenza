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
  pianoFallboardBorder: string;
  pianoFallboardText: string;
  pianoFallboardMuted: string;
  pianoInlayColor: string;
  pianoControlBg: string;
  pianoControlActiveBg: string;
  pianoControlBorder: string;
  pianoDotIdle: string;
  feltStrip: string;
  feltStripBottom: string;
  keybedBg: string;
  whiteKeyBg: string;
  whiteKeyGradient: string;
  whiteKeyBorder: string;
  whiteKeyShadow: string;
  whiteKeyLabelColor: string;
  whiteKeyShortcutBg: string;
  whiteKeyShortcutColor: string;
  blackKeyGradient: string;
  blackKeyBorder: string;
  blackKeyShadow: string;
  blackKeyActiveTop: string;
  blackKeyActiveTip: string;
  blackKeyShortcutColor: string;
  waterfallBg: string;
  waterfallBorder: string;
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
    pianoWoodTop: '#EFE5D3',
    pianoWoodBottom: '#E2D3BA',
    pianoFallboardBorder: 'rgba(138, 106, 66, 0.22)',
    pianoFallboardText: '#2D2218',
    pianoFallboardMuted: 'rgba(78, 60, 42, 0.72)',
    pianoInlayColor: '#9C6B27',
    pianoControlBg: 'rgba(92, 68, 42, 0.08)',
    pianoControlActiveBg: 'rgba(184, 125, 46, 0.22)',
    pianoControlBorder: 'rgba(120, 92, 58, 0.22)',
    pianoDotIdle: 'rgba(120, 92, 58, 0.34)',
    feltStrip: '#B84E3A',
    feltStripBottom: '#7F2D1F',
    keybedBg: '#D8C9B2',
    whiteKeyBg: '#FCF8F0',
    whiteKeyGradient: 'linear-gradient(180deg, #F5EFE2 0%, #FFFDF9 14%, #FAF4E8 88%, #EAE0CE 100%)',
    whiteKeyBorder: 'rgba(118, 92, 62, 0.22)',
    whiteKeyShadow: 'inset 0 -4px 5px rgba(100, 74, 44, 0.09), inset 0 1px 0 rgba(255,255,255,0.92)',
    whiteKeyLabelColor: 'rgba(92, 72, 52, 0.58)',
    whiteKeyShortcutBg: 'rgba(118, 92, 62, 0.10)',
    whiteKeyShortcutColor: 'rgba(78, 58, 38, 0.74)',
    blackKeyGradient: 'linear-gradient(180deg, #6E5846 0%, #4E3B2E 76%, #624D3C 93%, #3C2C21 100%)',
    blackKeyBorder: 'rgba(48, 34, 24, 0.34)',
    blackKeyShadow: '0 3px 6px rgba(68, 48, 28, 0.32), inset 0 -3px 3px rgba(255,244,226,0.12), inset 1px 0 0 rgba(255,244,226,0.14)',
    blackKeyActiveTop: '#5A4434',
    blackKeyActiveTip: '#FFF6E8',
    blackKeyShortcutColor: 'rgba(255, 245, 232, 0.64)',
    waterfallBg: 'linear-gradient(180deg, #ECE2CF 0%, #F7F1E3 100%)',
    waterfallBorder: 'rgba(138, 106, 66, 0.20)',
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
    pianoWoodTop: '#15203A',
    pianoWoodBottom: '#0B1224',
    pianoFallboardBorder: 'rgba(165, 192, 245, 0.14)',
    pianoFallboardText: '#ECF2FF',
    pianoFallboardMuted: 'rgba(186, 206, 245, 0.68)',
    pianoInlayColor: '#9ABCF8',
    pianoControlBg: 'rgba(255, 255, 255, 0.08)',
    pianoControlActiveBg: 'rgba(240, 184, 90, 0.24)',
    pianoControlBorder: 'rgba(186, 206, 245, 0.18)',
    pianoDotIdle: 'rgba(186, 206, 245, 0.30)',
    feltStrip: '#2B58A0',
    feltStripBottom: '#13284F',
    keybedBg: '#050912',
    whiteKeyBg: '#243150',
    whiteKeyGradient: 'linear-gradient(180deg, #2D3C61 0%, #243150 16%, #1D2842 86%, #161F36 100%)',
    whiteKeyBorder: 'rgba(6, 10, 22, 0.78)',
    whiteKeyShadow: 'inset 0 -4px 6px rgba(3, 6, 16, 0.55), inset 0 1px 0 rgba(186, 208, 250, 0.22), inset 1px 0 0 rgba(170, 196, 245, 0.08)',
    whiteKeyLabelColor: 'rgba(186, 206, 245, 0.62)',
    whiteKeyShortcutBg: 'rgba(186, 206, 245, 0.12)',
    whiteKeyShortcutColor: 'rgba(216, 228, 252, 0.78)',
    blackKeyGradient: 'linear-gradient(180deg, #131B30 0%, #090D19 76%, #15203A 94%, #050811 100%)',
    blackKeyBorder: 'rgba(148, 178, 235, 0.18)',
    blackKeyShadow: '0 5px 10px rgba(0, 0, 0, 0.78), inset 0 -3px 4px rgba(165, 195, 250, 0.14), inset 1px 0 0 rgba(165, 195, 250, 0.12)',
    blackKeyActiveTop: '#15203A',
    blackKeyActiveTip: '#FFF7E6',
    blackKeyShortcutColor: 'rgba(186, 206, 245, 0.54)',
    waterfallBg: 'linear-gradient(180deg, #060B18 0%, #101C39 100%)',
    waterfallBorder: 'rgba(148, 178, 235, 0.16)',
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
    pianoWoodTop: '#DFEBE0',
    pianoWoodBottom: '#CDDDCF',
    pianoFallboardBorder: 'rgba(54, 96, 76, 0.18)',
    pianoFallboardText: '#1C3027',
    pianoFallboardMuted: 'rgba(48, 78, 64, 0.72)',
    pianoInlayColor: '#2E6E57',
    pianoControlBg: 'rgba(42, 82, 64, 0.08)',
    pianoControlActiveBg: 'rgba(57, 119, 95, 0.22)',
    pianoControlBorder: 'rgba(54, 96, 76, 0.20)',
    pianoDotIdle: 'rgba(54, 96, 76, 0.32)',
    feltStrip: '#3A7E66',
    feltStripBottom: '#225442',
    keybedBg: '#C2D4C5',
    whiteKeyBg: '#F8FBF7',
    whiteKeyGradient: 'linear-gradient(180deg, #EDF5ED 0%, #FDFFFC 14%, #F5FAF4 88%, #E1ECE1 100%)',
    whiteKeyBorder: 'rgba(48, 86, 68, 0.20)',
    whiteKeyShadow: 'inset 0 -4px 5px rgba(36, 72, 54, 0.08), inset 0 1px 0 rgba(255,255,255,0.95)',
    whiteKeyLabelColor: 'rgba(50, 82, 68, 0.58)',
    whiteKeyShortcutBg: 'rgba(48, 86, 68, 0.09)',
    whiteKeyShortcutColor: 'rgba(40, 70, 56, 0.74)',
    blackKeyGradient: 'linear-gradient(180deg, #4B685B 0%, #314A3E 76%, #415E51 93%, #253A30 100%)',
    blackKeyBorder: 'rgba(26, 46, 38, 0.34)',
    blackKeyShadow: '0 3px 6px rgba(28, 56, 42, 0.28), inset 0 -3px 3px rgba(235,252,242,0.12), inset 1px 0 0 rgba(235,252,242,0.14)',
    blackKeyActiveTop: '#3B5649',
    blackKeyActiveTip: '#F2FBF6',
    blackKeyShortcutColor: 'rgba(236, 250, 242, 0.65)',
    waterfallBg: 'linear-gradient(180deg, #DAE6DB 0%, #EDF4EC 100%)',
    waterfallBorder: 'rgba(54, 96, 76, 0.18)',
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
    pianoWoodTop: '#F6E4EA',
    pianoWoodBottom: '#EBD1DA',
    pianoFallboardBorder: 'rgba(148, 82, 108, 0.18)',
    pianoFallboardText: '#36202F',
    pianoFallboardMuted: 'rgba(98, 62, 84, 0.72)',
    pianoInlayColor: '#B54B6B',
    pianoControlBg: 'rgba(138, 72, 102, 0.08)',
    pianoControlActiveBg: 'rgba(202, 91, 119, 0.22)',
    pianoControlBorder: 'rgba(148, 82, 108, 0.20)',
    pianoDotIdle: 'rgba(148, 82, 108, 0.32)',
    feltStrip: '#D46082',
    feltStripBottom: '#983B58',
    keybedBg: '#E3C7D1',
    whiteKeyBg: '#FFFAFC',
    whiteKeyGradient: 'linear-gradient(180deg, #F9ECF0 0%, #FFFFFF 14%, #FEF7FA 88%, #F1DFE6 100%)',
    whiteKeyBorder: 'rgba(136, 78, 104, 0.19)',
    whiteKeyShadow: 'inset 0 -4px 5px rgba(128, 64, 92, 0.08), inset 0 1px 0 rgba(255,255,255,0.95)',
    whiteKeyLabelColor: 'rgba(104, 66, 88, 0.58)',
    whiteKeyShortcutBg: 'rgba(136, 78, 104, 0.09)',
    whiteKeyShortcutColor: 'rgba(92, 54, 76, 0.74)',
    blackKeyGradient: 'linear-gradient(180deg, #73556C 0%, #52394D 76%, #664A60 93%, #3F2A3B 100%)',
    blackKeyBorder: 'rgba(62, 36, 56, 0.32)',
    blackKeyShadow: '0 3px 6px rgba(92, 46, 74, 0.28), inset 0 -3px 3px rgba(255,238,246,0.13), inset 1px 0 0 rgba(255,238,246,0.15)',
    blackKeyActiveTop: '#5D4258',
    blackKeyActiveTip: '#FFF4F8',
    blackKeyShortcutColor: 'rgba(255, 240, 247, 0.66)',
    waterfallBg: 'linear-gradient(180deg, #F3DFE6 0%, #FCF2F5 100%)',
    waterfallBorder: 'rgba(148, 82, 108, 0.18)',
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
    pianoWoodTop: '#EDF0F5',
    pianoWoodBottom: '#DEE3EC',
    pianoFallboardBorder: 'rgba(30, 41, 59, 0.14)',
    pianoFallboardText: '#11151E',
    pianoFallboardMuted: 'rgba(51, 65, 85, 0.72)',
    pianoInlayColor: '#1F56C2',
    pianoControlBg: 'rgba(15, 23, 42, 0.06)',
    pianoControlActiveBg: 'rgba(31, 86, 194, 0.18)',
    pianoControlBorder: 'rgba(30, 41, 59, 0.16)',
    pianoDotIdle: 'rgba(51, 65, 85, 0.30)',
    feltStrip: '#E04826',
    feltStripBottom: '#A62F15',
    keybedBg: '#CFD6E1',
    whiteKeyBg: '#FFFFFF',
    whiteKeyGradient: 'linear-gradient(180deg, #F5F7FA 0%, #FFFFFF 14%, #FFFFFF 88%, #E7ECF3 100%)',
    whiteKeyBorder: 'rgba(30, 41, 59, 0.18)',
    whiteKeyShadow: 'inset 0 -4px 5px rgba(15, 23, 42, 0.07), inset 0 1px 0 rgba(255,255,255,1)',
    whiteKeyLabelColor: 'rgba(51, 65, 85, 0.56)',
    whiteKeyShortcutBg: 'rgba(15, 23, 42, 0.07)',
    whiteKeyShortcutColor: 'rgba(30, 41, 59, 0.74)',
    blackKeyGradient: 'linear-gradient(180deg, #475266 0%, #2B3342 76%, #3D4759 93%, #1F2530 100%)',
    blackKeyBorder: 'rgba(15, 23, 42, 0.34)',
    blackKeyShadow: '0 3px 6px rgba(15, 23, 42, 0.28), inset 0 -3px 3px rgba(241,245,249,0.12), inset 1px 0 0 rgba(241,245,249,0.15)',
    blackKeyActiveTop: '#343D4F',
    blackKeyActiveTip: '#F8FAFC',
    blackKeyShortcutColor: 'rgba(241, 245, 249, 0.65)',
    waterfallBg: 'linear-gradient(180deg, #E4E8F0 0%, #F3F5F9 100%)',
    waterfallBorder: 'rgba(30, 41, 59, 0.14)',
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
