const shared = {
  primary: '#6557E8',
  primaryDark: '#4638B8',
  accent: '#F5B83B',
  danger: '#DC5966',
  success: '#2F936C',
};

export const lightTheme = {
  ...shared,
  mode: 'light',
  background: '#F5F5FA',
  surface: '#FFFFFF',
  surfaceAlt: '#F0EFF8',
  text: '#20212B',
  muted: '#717485',
  border: '#E7E7EF',
  overlay: 'rgba(20,18,33,0.58)',
  primarySoft: '#EEECFF',
  warningSoft: '#FFF4DD',
  dangerSoft: '#FFF0F2',
};

export const darkTheme = {
  ...shared,
  mode: 'dark',
  background: '#12121A',
  surface: '#1C1C27',
  surfaceAlt: '#252532',
  text: '#F5F4FA',
  muted: '#A7A8B6',
  border: '#343442',
  overlay: 'rgba(0,0,0,0.72)',
  primarySoft: '#2D2952',
  warningSoft: '#382E1D',
  dangerSoft: '#3B2228',
};

export const themes = {
  light: lightTheme,
  dark: darkTheme,
};
