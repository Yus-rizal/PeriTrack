import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { spring } from '@/constants/motion';
import { Inter, PT } from '@/constants/peritrack';
import type { DeviceStatus } from '@/models/device';

/**
 * Tappable row that shrinks to 0.97 with the QUICK spring while pressed and returns with GENTLE
 * (motion-spec §4.2b "Row press", §4.3).
 */
export function PressRow({
  onPress,
  label,
  style,
  children,
  disabled,
}: {
  onPress?: () => void;
  label: string;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
  disabled?: boolean;
}) {
  const p = useSharedValue(0);
  const scaleStyle = useAnimatedStyle(() => ({ transform: [{ scale: 1 - 0.03 * p.get() }] }));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled || !onPress}
      onPress={onPress}
      onPressIn={() => p.set(withSpring(1, spring.quick))}
      onPressOut={() => p.set(withSpring(0, spring.gentle))}>
      <Animated.View style={[style, scaleStyle]}>{children}</Animated.View>
    </Pressable>
  );
}

export type PillTone = 'green' | 'amber' | 'red';

/** Device status → pill label and colour (users list, profile devices). */
export const DEVICE_STATUS_PILL: Record<DeviceStatus, { label: string; tone: PillTone }> = {
  'in-use': { label: 'In use', tone: 'green' },
  spare: { label: 'Spare', tone: 'amber' },
  faulty: { label: 'Faulty', tone: 'red' },
};

const PILL: Record<PillTone, { bg: string; fg: string }> = {
  green: { bg: PT.greenBg, fg: PT.green },
  amber: { bg: PT.amberBg, fg: PT.amber },
  red: { bg: PT.dangerBg, fg: PT.danger },
};

/** "● In use" style pill: 22 tall, r 11, 6px dot, 11 Semi Bold. Pass `large` for the 24px details pill. */
export function StatusPill({ label, tone, large = false }: { label: string; tone: PillTone; large?: boolean }) {
  const c = PILL[tone];
  return (
    <View style={[styles.pill, large && styles.pillLarge, { backgroundColor: c.bg }]}>
      <View style={[styles.pillDot, large && styles.pillDotLarge, { backgroundColor: c.fg }]} />
      <Text style={[styles.pillText, large && styles.pillTextLarge, { color: c.fg }]}>{label}</Text>
    </View>
  );
}

// Pastel avatar tones from 01b · Laptop Users.
const SLATE = { bg: '#DEE8F2', fg: '#334D66' };
const AMBER = { bg: '#FEEED9', fg: '#CC781F' };
const GREEN = { bg: '#E2F4E9', fg: '#219454' };
const PURPLE = { bg: '#EDE8FE', fg: '#6E54D9' };
const BLUE = { bg: '#E5EFFD', fg: '#2F6FD6' };
const RED = { bg: '#FDEAEA', fg: '#CC4047' };
const AVATAR_TONES = [SLATE, AMBER, GREEN, PURPLE, BLUE];

function toneFor(key: string) {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return AVATAR_TONES[h % AVATAR_TONES.length];
}

/** Round initials avatar with a stable pastel colour per person; `null` draws the grey "—" spare avatar. */
export function InitialsAvatar({
  id,
  initials,
  size = 46,
  selected = false,
}: {
  id: string | null;
  initials: string;
  size?: number;
  /** White background, for the highlighted row of a menu (03e). */
  selected?: boolean;
}) {
  const tone = id ? toneFor(id) : { bg: PT.tile, fg: PT.grey };
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: selected ? PT.white : tone.bg }]}>
      <Text style={[styles.avatarText, { color: tone.fg }, size < 40 && { fontSize: size < 32 ? 11 : 12 }]}>{id ? initials : '—'}</Text>
    </View>
  );
}

const YELLOW = { bg: '#FFFEB2', fg: '#D69C2F' };
const CORAL = { bg: '#FFB2B2', fg: '#D62F32' };

// Department badge colours. LG, AC, HR, NP, MN from 03f · Edit Device (Department), Figma 2026-11-28;
// the rest (department list updated 2026-11-30) picked from the same palette, no two neighbours alike.
const DEPT_TONES: Record<string, { bg: string; fg: string }> = {
  LG: SLATE,
  PC: AMBER,
  CM: PURPLE,
  PT: GREEN,
  MN: CORAL,
  AC: BLUE,
  CO: RED,
  HR: GREEN,
  MIS: PURPLE,
  SF: RED,
  NP: YELLOW,
  QA: SLATE,
  EH: AMBER,
};

/**
 * Rounded-square department badge with its 2-letter code, e.g. "LG" (03c field: 28, r 8, 10 Bold;
 * 03f menu: 32, r 9, 11 Bold). `selected` turns the background white, as on the highlighted menu row.
 */
export function DeptBadge({ code, size = 32, selected = false }: { code: string; size?: number; selected?: boolean }) {
  const tone = DEPT_TONES[code] ?? toneFor(code);
  const small = size < 30;
  return (
    <View
      style={[
        styles.badge,
        { width: size, height: size, borderRadius: small ? 8 : 9, backgroundColor: selected ? PT.white : tone.bg },
      ]}>
      <Text style={[styles.badgeText, { fontSize: small ? 10 : 11, color: tone.fg }]}>{code}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontFamily: Inter.bold },
  pill: {
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-end',
  },
  pillLarge: { height: 24, borderRadius: 12, paddingHorizontal: 10, gap: 5 },
  pillDot: { width: 6, height: 6, borderRadius: 3 },
  pillDotLarge: { width: 7, height: 7, borderRadius: 3.5 },
  pillText: { fontFamily: Inter.semibold, fontSize: 11 },
  pillTextLarge: { fontSize: 12 },
  avatar: { alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: Inter.semibold, fontSize: 15 },
});
