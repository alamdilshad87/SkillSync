// "After dark" theme: near-black plum surfaces, hot pink → violet neon accents.
// Token names are kept from the original light theme so every screen picks this up;
// `plum` is now the bright brand accent used for text and icons on dark surfaces.
export const colors = {
  plum: '#FF8AD0',
  plumDark: '#170A1C',
  plumMid: '#3A1640',
  pink: '#FF5FBF',
  pinkDeep: '#FF3D9A',
  pinkSoft: 'rgba(255,95,191,0.13)',
  pinkBorder: 'rgba(255,95,191,0.32)',
  lilac: 'rgba(161,60,255,0.16)',
  violet: '#A13CFF',
  blueSoft: 'rgba(124,196,255,0.13)',
  blue: '#7CC4FF',
  blueDeep: '#8FD0FF',
  ink: '#FFFFFF',
  slate: '#E7DAEC',
  muted: '#A893AE',
  faint: '#6F5C77',
  bg: '#0C0610',
  card: '#1A0F20',
  cardHigh: '#24152B',
  border: 'rgba(255,255,255,0.08)',
  green: '#3BE39B',
  greenSoft: 'rgba(59,227,155,0.14)',
  red: '#FF5470',
  redSoft: 'rgba(255,84,112,0.14)',
  amber: '#FFC15E',
  amberSoft: 'rgba(255,193,94,0.14)',
} as const;

/** Gradient stops, used with expo-linear-gradient. */
export const gradients = {
  brand: ['#FF4FB3', '#A13CFF'] as const, // primary buttons: hot pink → violet
  pink: ['#FF8AD0', '#FF3D9A'] as const, // like button, highlights
  hero: ['#1B0820', '#5A1660', '#FF4FB3'] as const, // big headers, match moment
  blush: ['rgba(255,79,179,0.22)', 'rgba(12,6,16,0)'] as const, // page glow
  photo: ['rgba(12,6,16,0)', 'rgba(12,6,16,0.25)', 'rgba(12,6,16,0.96)'] as const, // text over photos
};

export const fonts = {
  regular: 'Montserrat-Regular',
  medium: 'Montserrat-Medium',
  semibold: 'Montserrat-SemiBold',
  bold: 'Montserrat-Bold',
  extrabold: 'Montserrat-ExtraBold',
} as const;

export const radius = { sm: 10, md: 16, lg: 22, xl: 30, pill: 999 } as const;
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const shadow = {
  shadowColor: '#000000',
  shadowOpacity: 0.45,
  shadowRadius: 22,
  shadowOffset: { width: 0, height: 10 },
  elevation: 6,
} as const;

/** Neon pink glow for primary actions. */
export const glow = {
  shadowColor: '#FF3D9A',
  shadowOpacity: 0.55,
  shadowRadius: 22,
  shadowOffset: { width: 0, height: 6 },
  elevation: 8,
} as const;

// Max width for content on tablets / web so the phone layout doesn't stretch.
export const MAX_WIDTH = 520;
