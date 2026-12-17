// Tokens taken from the Uni+Connect Figma file.
export const colors = {
  primary: '#E31B23',
  maroon: '#7A0019',
  ink: '#141414',
  white: '#FFFFFF',
  canvas: '#FAFAFA',
  muted: '#6B6B6B',
  softRed: '#FAEAED',
  chip: '#F5F3F3',
  line: '#EFEBEB',
  dashed: '#C8919F',
  heroText: '#FFE9EC',
  interests: {
    yellow: '#F7CA45',
    green: '#61BD78',
    orange: '#F59155',
    pink: '#EF82B2',
    blue: '#66AAEF',
  },
  // Compatibility aliases for existing consumers.
  red: '#E31B23',
  text: '#141414',
  background: '#FAFAFA',
};

export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extraBold: 'PlusJakartaSans_800ExtraBold',
  termsRegular: 'Inter_600SemiBold',
  termsBold: 'Inter_700Bold',
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, gutter: 20 };

export const gradients = {
  primary: {
    colors: ['#E31B23', '#7A0019'],
    start: { x: 0, y: 0.5 },
    end: { x: 1, y: 0.5 },
  },
};

export const shadows = {
  primary: '0px 6px 20px rgba(133, 0, 28, 0.23)',
  card: '0px 5px 20px rgba(55, 21, 28, 0.07)',
  cell: '0px 4px 12px rgba(55, 21, 28, 0.04)',
  sheet: '0px 8px 28px rgba(55, 21, 28, 0.14)',
  button: '0px 1px 2px rgba(0, 0, 0, 0.05)',
};

export const text = {
  eyebrow: { fontFamily: fonts.extraBold, fontSize: 10, lineHeight: 16, letterSpacing: 1.65, textTransform: 'uppercase' },
  fieldLabel: { fontFamily: fonts.extraBold, fontSize: 10, lineHeight: 12, letterSpacing: 1, textTransform: 'uppercase', color: colors.muted },
  field: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 22, color: colors.ink },
  small: { fontFamily: fonts.semiBold, fontSize: 13, lineHeight: 20, color: colors.muted },
  section: { fontFamily: fonts.extraBold, fontSize: 18, lineHeight: 24, letterSpacing: -0.35, color: colors.ink },
};
