/** PeriTrack palette, from the Figma file "MIS project" (see docs/motion-spec.md §1.5). */
export const PT = {
  navy: '#0E2433',
  navyPressedGo: '#293F52',
  ink: '#0E1B26',
  blue: '#3B7BE0',
  linkBlue: '#2F6FD6',
  bg: '#F4F6F8',
  soft: '#F1F4F7',
  tile: '#E8EDF2',
  grey: '#8A94A0',
  greyOnNavy: '#B8C4D1',
  slate: '#53677A',
  slateDark: '#3E5F78',
  navIcon: '#5A6672',
  red: '#E5484D',
  white: '#FFFFFF',
  shadow: '#0D1A26',
  toggleOff: '#C7CFD9',
  online: '#3DD68C',
  matched: '#22A55B',
  avatarInk: '#2B3A48',
  heroTop: '#8FB4CB',
  heroBottom: '#4D7D9A',
  danger: '#D64545',
  dangerBorder: '#F3C9C9',
  inUseBg: '#E3F5EA',
  inUseText: '#1E8A4C',
  metaBg: '#F3F5F8',
  outline: '#DBE3EB',
  shutterRing: '#DCE3EA',
  // Status pills (users list, profile, details)
  green: '#219454',
  greenBg: '#E2F4E9',
  amber: '#CC7A1F',
  amberBg: '#FEEED9',
  dangerBg: '#FDECEC',
  // Scan FAB, Add-user button and sheet (blue gradient)
  gradTop: '#6BA6F5',
  gradBottom: '#2F6FD6',
  blueSoft: '#E5EFFD',
  toastOk: '#33BF73',
  handle: '#D9DEE3',
} as const;

export const Inter = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

/** Figma drop shadows as RN `boxShadow` strings. */
export const shadow = {
  button: '0 4px 12px rgba(13, 26, 38, 0.06)',
  input: '0 4px 12px rgba(13, 26, 38, 0.04)',
  tile: '0 12px 24px rgba(13, 26, 38, 0.18)',
  card: '0 10px 30px rgba(13, 26, 38, 0.12)',
  profileCard: '0 12px 28px rgba(13, 26, 38, 0.12)',
  cta: '0 10px 24px rgba(13, 36, 51, 0.22)',
  signIn: '0 10px 20px rgba(13, 26, 38, 0.25)',
  row: '0 2px 10px rgba(13, 26, 38, 0.06)',
  segment: '0 2px 6px rgba(13, 26, 38, 0.08)',
} as const;
