/**
 * Field Shift mobile design system — adopted from RVeM tri-electric design system:
 * - Dominant Ultramarine Electric Blue: #3670FF
 * - Electric Golden Yellow Accent:      #F9D601
 * - Electric Eco Green Accent:          #00D66B
 * - Dominant Chinese Black:             #171717
 * - Cool Canvas & Crisp Surfaces:       #F3F5F8 / #FFFFFF
 *
 * Paired with Olive Display headlines, Suncoast Grot body text, 4-point spacing grid,
 * continuous-curve 26px squircle cards, spring-sliding floating squircle docks,
 * and Reanimated 4 motion tokens.
 */

import '@/global.css';

import { Platform } from 'react-native';
import { Easing } from 'react-native-reanimated';

export const brandPalette = {
  ultramarineBlue: '#3670FF',
  electricBlue: '#3670FF',
  electricBlueDark: '#2458DB',
  golden: '#F9D601',
  electricYellow: '#F9D601',
  electricGreen: '#00D66B',
  electricGreenDark: '#00B85A',
  electricGreenDeep: '#007A3D',
  chineseBlack: '#171717',
  brightGray: '#EFEFEF',
} as const;

export const roofiThemes = {
  light: {
    background: '#F3F5F8',
    surface: '#FFFFFF',
    surfaceSubtle: '#E9EDF3',
    surfaceRaised: '#FFFFFF',
    foreground: '#171717',
    secondary: '#52525B',
    mutedText: '#8E8E93',
    border: '#E2E4E9',
    divider: '#E2E4E9',

    // Core tri-electric brand system
    primary: '#3670FF',
    primaryPressed: '#2458DB',
    onPrimary: '#FFFFFF',

    accent: '#F9D601',
    onAccent: '#171717',

    eco: '#00D66B',
    ecoPressed: '#00B85A',
    onEco: '#171717',
    ecoSoft: '#E6FFF1',
    ecoInk: '#007A3D',

    muted: '#EFEFEF',
    success: '#00C863',
    successSurface: '#E6FFF1',
    error: '#DC2626',
    errorSurface: '#FEF2F2',
    warning: '#9A7B00',
    warningSurface: '#FFF9D6',

    // RVeM semantic tone buckets
    electricBlue: {
      surface: '#EBF1FF',
      tint: '#EBF1FF',
      ink: '#1E4CE0',
      edge: '#3670FF',
    },
    electricGreen: {
      surface: '#E6FFF1',
      tint: '#E6FFF1',
      ink: '#007A3D',
      edge: '#00D66B',
    },
    electricYellow: {
      surface: '#FFF9D6',
      tint: '#FFF9D6',
      ink: '#7A6200',
      edge: '#F9D601',
    },
    neutral: {
      surface: '#EFEFEF',
      tint: '#EFEFEF',
      ink: '#171717',
      edge: '#52525B',
    },

    // Existing Field Shift bucket aliases mapped to RVeM tri-electric palette
    personal: {
      surface: '#EBF1FF',
      tint: '#EBF1FF',
      ink: '#1E4CE0',
      edge: '#3670FF',
    },
    company: {
      surface: '#E6FFF1',
      tint: '#E6FFF1',
      ink: '#007A3D',
      edge: '#00D66B',
    },
    group: {
      surface: '#EFEFEF',
      tint: '#EFEFEF',
      ink: '#171717',
      edge: '#52525B',
    },
    pair: {
      surface: '#EBF1FF',
      tint: '#EBF1FF',
      ink: '#1E4CE0',
      edge: '#3670FF',
    },
    pink: {
      surface: '#EBF1FF',
      tint: '#EBF1FF',
      ink: '#1E4CE0',
      edge: '#3670FF',
    },
    gold: {
      surface: '#FFF9D6',
      tint: '#FFF9D6',
      ink: '#7A6200',
      edge: '#F9D601',
    },
    sage: {
      surface: '#E6FFF1',
      tint: '#E6FFF1',
      ink: '#007A3D',
      edge: '#00D66B',
    },
    cyan: {
      surface: '#EBF1FF',
      tint: '#EBF1FF',
      ink: '#1E4CE0',
      edge: '#3670FF',
    },

    // Semantic aliases
    text: '#171717',
    textSecondary: '#52525B',
    textMuted: '#8E8E93',
    backgroundElement: '#EFEFEF',
    backgroundSelected: '#3670FF',
    primarySoft: '#EBF1FF',
    primaryText: '#1E4CE0',
    sageSoft: '#E6FFF1',
    sageText: '#007A3D',
    amber: '#7A6200',
    amberSoft: '#FFF9D6',
    blue: '#3670FF',
    blueSoft: '#EBF1FF',
    iconBg: '#EFEFEF',
  },
  dark: {
    background: '#111214',
    surface: '#1C1D22',
    surfaceSubtle: '#25272E',
    surfaceRaised: '#2E3036',
    foreground: '#EFEFEF',
    secondary: '#B4B6BE',
    mutedText: '#8E9099',
    border: '#32353D',
    divider: '#2A2C33',

    // Core tri-electric brand system
    primary: '#3670FF',
    primaryPressed: '#5B8BFF',
    onPrimary: '#FFFFFF',

    accent: '#F9D601',
    onAccent: '#171717',

    eco: '#00D66B',
    ecoPressed: '#34E88B',
    onEco: '#171717',
    ecoSoft: '#0D2B1D',
    ecoInk: '#4DFFA0',

    muted: '#27292E',
    success: '#00D66B',
    successSurface: '#0D2B1D',
    error: '#FF7777',
    errorSurface: '#3A1D20',
    warning: '#F9D601',
    warningSurface: '#332D12',

    // RVeM semantic tone buckets
    electricBlue: {
      surface: '#1B2848',
      tint: '#1B2848',
      ink: '#8AB0FF',
      edge: '#3670FF',
    },
    electricGreen: {
      surface: '#0D2B1D',
      tint: '#0D2B1D',
      ink: '#4DFFA0',
      edge: '#00D66B',
    },
    electricYellow: {
      surface: '#332D12',
      tint: '#332D12',
      ink: '#F9D601',
      edge: '#F9D601',
    },
    neutral: {
      surface: '#27292E',
      tint: '#27292E',
      ink: '#EFEFEF',
      edge: '#8E9099',
    },

    // Existing Field Shift bucket aliases mapped to RVeM tri-electric dark palette
    personal: {
      surface: '#1B2848',
      tint: '#1B2848',
      ink: '#8AB0FF',
      edge: '#3670FF',
    },
    company: {
      surface: '#0D2B1D',
      tint: '#0D2B1D',
      ink: '#4DFFA0',
      edge: '#00D66B',
    },
    group: {
      surface: '#27292E',
      tint: '#27292E',
      ink: '#EFEFEF',
      edge: '#8E9099',
    },
    pair: {
      surface: '#1B2848',
      tint: '#1B2848',
      ink: '#8AB0FF',
      edge: '#3670FF',
    },
    pink: {
      surface: '#1B2848',
      tint: '#1B2848',
      ink: '#8AB0FF',
      edge: '#3670FF',
    },
    gold: {
      surface: '#332D12',
      tint: '#332D12',
      ink: '#F9D601',
      edge: '#F9D601',
    },
    sage: {
      surface: '#0D2B1D',
      tint: '#0D2B1D',
      ink: '#4DFFA0',
      edge: '#00D66B',
    },
    cyan: {
      surface: '#1B2848',
      tint: '#1B2848',
      ink: '#8AB0FF',
      edge: '#3670FF',
    },

    // Semantic aliases
    text: '#EFEFEF',
    textSecondary: '#B4B6BE',
    textMuted: '#8E9099',
    backgroundElement: '#27292E',
    backgroundSelected: '#3670FF',
    primarySoft: '#1B2848',
    primaryText: '#8AB0FF',
    sageSoft: '#0D2B1D',
    sageText: '#4DFFA0',
    amber: '#F9D601',
    amberSoft: '#332D12',
    blue: '#3670FF',
    blueSoft: '#1B2848',
    iconBg: '#27292E',
  },
} as const;

export const roofiSpacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
} as const;

export const roofiRadii = {
  none: 0,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 26,
  hero: 30,
  modal: 32,
  frame: 40,
  pill: 9999,
} as const;

export const SQUIRCLE_CURVE = {
  borderCurve: 'continuous' as const,
};

export function squircle(radius: number) {
  return {
    borderRadius: radius,
    borderCurve: 'continuous' as const,
  };
}

export const roofiTypography = {
  fontFamily: {
    display: 'OliveDisplay-Bold',
    displayMedium: 'OliveDisplay-Medium',
    body: 'SuncoastGrot-Medium',
    bodyBold: 'SuncoastGrot-Bold',
    bodyHeavy: 'SuncoastGrot-Black',
    mono:
      Platform.select({ ios: 'ui-monospace', default: 'monospace' }) ??
      'monospace',
  },
  fontSize: {
    caption: 11,
    label: 12,
    button: 13,
    body: 14,
    price: 16,
    screenTitle: 24,
    stat: 28,
    displayM: 36,
    displayL: 48,
    displayXL: 64,
  },
  lineHeight: {
    caption: 16,
    label: 16,
    button: 16,
    body: 20,
    price: 20,
    screenTitle: 32,
    stat: 32,
    displayM: 40,
    displayL: 48,
    displayXL: 60,
  },
  fontWeight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    heavy: '900',
  },
} as const;

export const roofiNavigation = {
  background: '#171717',
  foreground: '#FFFFFF',
  inactive: '#9A9AA2',
  activeSurface: '#3670FF',
  ecoSurface: '#00D66B',
  orbSurface: '#F9D601',
} as const;

export const rvemMotion = {
  easeOut: Easing.bezier(0.23, 1, 0.32, 1),
  easeInOut: Easing.bezier(0.77, 0, 0.175, 1),
  easeDrawer: Easing.bezier(0.32, 0.72, 0, 1),
  duration: {
    press: 160,
    popover: 180,
    modal: 220,
    drawer: 280,
  },
  spring: {
    duration: 500,
    dampingRatio: 0.8,
  },
  springSnappy: {
    duration: 360,
    dampingRatio: 0.84,
  },
} as const;

export const Colors = roofiThemes;

export type ThemeColor =
  | 'background'
  | 'surface'
  | 'surfaceSubtle'
  | 'surfaceRaised'
  | 'foreground'
  | 'secondary'
  | 'mutedText'
  | 'border'
  | 'divider'
  | 'primary'
  | 'primaryPressed'
  | 'accent'
  | 'onPrimary'
  | 'onAccent'
  | 'eco'
  | 'ecoPressed'
  | 'onEco'
  | 'ecoSoft'
  | 'ecoInk'
  | 'muted'
  | 'success'
  | 'successSurface'
  | 'error'
  | 'errorSurface'
  | 'warning'
  | 'warningSurface'
  | 'text'
  | 'textSecondary'
  | 'textMuted'
  | 'backgroundElement'
  | 'backgroundSelected'
  | 'primarySoft'
  | 'primaryText'
  | 'sageSoft'
  | 'sageText'
  | 'amber'
  | 'amberSoft'
  | 'blue'
  | 'blueSoft'
  | 'iconBg';

export const Fonts = {
  sans: roofiTypography.fontFamily.body,
  sansBold: roofiTypography.fontFamily.bodyBold,
  sansHeavy: roofiTypography.fontFamily.bodyHeavy,
  display: roofiTypography.fontFamily.display,
  displayMedium: roofiTypography.fontFamily.displayMedium,
  serif: roofiTypography.fontFamily.display,
  rounded: roofiTypography.fontFamily.bodyBold,
  mono: roofiTypography.fontFamily.mono,
};

export const Spacing = {
  half: 2,
  one: roofiSpacing[1],
  two: roofiSpacing[2],
  three: roofiSpacing[4],
  four: roofiSpacing[5],
  five: roofiSpacing[6],
  six: roofiSpacing[16],
} as const;

export const Radii = {
  xs: roofiRadii.md,
  sm: roofiRadii.lg,
  md: roofiRadii.xl,
  lg: roofiRadii['2xl'],
  xl: 26,
  pill: roofiRadii.pill,
} as const;

export const CardShadow = Platform.select({
  ios: {
    shadowColor: '#111214',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.045,
    shadowRadius: 16,
  },
  android: {
    elevation: 2,
  },
  default: {
    boxShadow: '0px 6px 20px rgba(17, 18, 20, 0.045)',
  },
});

export const BottomTabInset =
  Platform.select({ ios: 88, android: 94, web: 96 }) ?? 90;
export const MaxContentWidth = 800;
