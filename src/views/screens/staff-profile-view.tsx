import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ease, spring } from '@/constants/motion';
import { Inter, PT, shadow } from '@/constants/peritrack';
import { useAddUserController } from '@/controllers/use-add-user-controller';
import { useProfileController } from '@/controllers/use-profile-controller';
import { useEntrance } from '@/hooks/use-entrance';
import { useFocusLoop } from '@/hooks/use-focus-loop';
import { isDeviceKind, type Device } from '@/models/device';
import type { Staff, StaffStatus } from '@/models/staff';
import { AddUserSheet } from '@/views/components/add-user-sheet';
import { DeviceIcon } from '@/views/components/device-icon';
import {
  AddUserIcon,
  BriefcaseIcon,
  BuildingIcon,
  CalendarIcon,
  CheckCircleIcon,
  ChevronRight,
} from '@/views/components/line-icons';
import { DEVICE_STATUS_PILL, PressRow, StatusPill, type PillTone } from '@/views/components/list-parts';
import { ChevronLeft, Glow, HERO_STOPS, RoundButton, VGradient } from '@/views/components/primitives';
import { SuccessToast } from '@/views/components/toast';

const START = 100; // GENTLE, after 0.1s (motion-spec §4.3)
const STAGGER = 40;

/** Figma btn/offboard: red left → right gradient (#F43D3D at 23% → #D80606 at 72%). */
const RETURN_STOPS: [number, string][] = [
  [0.23, '#F43D3D'],
  [0.72, '#D80606'],
];

const STAFF_STATUS: Record<StaffStatus, { label: string; tone: PillTone }> = {
  active: { label: 'Active', tone: 'green' },
  'on-leave': { label: 'On leave', tone: 'amber' },
  offboarded: { label: 'Offboarded', tone: 'red' },
};

type Mode = 'devices' | 'details';

/** VIEW · 02 Staff Profile — the signed-in user's profile with "Devices in use". */
export default function StaffProfileView() {
  return <ProfileScreen mode="devices" />;
}

/** VIEW · 03b User Device Details — an assignee's profile with the "Details" list. */
export function StaffDetailsView() {
  return <ProfileScreen mode="details" />;
}

function ProfileScreen({ mode }: { mode: Mode }) {
  const c = useProfileController();
  const addUser = useAddUserController();
  const { staff } = c;
  const insets = useSafeAreaInsets();
  const showAdmin = mode === 'devices' && c.isAdminSelf;

  const titleIn = useEntrance({ fade: true }, spring.gentle, START);
  const cardIn = useEntrance({ y: 40, fade: true }, spring.gentle, START + 50);
  const adminIn = useEntrance({ y: 60, fade: true }, spring.gentle, START + 75);
  const listTitleIn = useEntrance({ y: 80, fade: true }, spring.gentle, START + 100);
  const offboardIn = useEntrance({ y: 140, fade: true }, spring.gentle, START + 150);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 7 }]}>
      <StatusBar style={addUser.open ? 'light' : 'dark'} />

      <View style={styles.header}>
        <RoundButton label="Back" onPress={c.back}>
          <ChevronLeft />
        </RoundButton>
        <Animated.Text style={[styles.title, titleIn]} accessibilityRole="header">
          Staff profile
        </Animated.Text>
        <RoundButton label="More options" onPress={c.showMore}>
          <View style={styles.dots}>
            {[0, 1, 2].map((i) => (
              <View key={i} style={styles.dot} />
            ))}
          </View>
        </RoundButton>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 12) + 24 }]}
        showsVerticalScrollIndicator={false}>
        <Animated.View style={[styles.card, cardIn]}>
          <VGradient stops={HERO_STOPS} />
          <Avatar initials={staff.initials} online={staff.online} />
          <Text style={styles.name}>{staff.name}</Text>
          {mode === 'devices' && (
            <Text style={styles.meta}>
              {staff.position} · {staff.floor} · {staff.id}
            </Text>
          )}
          {showAdmin && (
            <View style={styles.adminPill}>
              <Text style={styles.adminText}>ADMIN</Text>
            </View>
          )}
        </Animated.View>

        {showAdmin && (
          <Animated.View style={adminIn}>
            <Text style={styles.sectionTitle} accessibilityRole="header">
              Admin
            </Text>
            <PressRow label="Add user, create an account for a new staff member" onPress={addUser.openSheet} style={styles.adminRow}>
              <View style={styles.adminTile}>
                <AddUserIcon size={20} />
              </View>
              <View style={styles.rowMain}>
                <Text style={styles.adminRowTitle}>Add user</Text>
                <Text style={styles.rowMeta} numberOfLines={1}>
                  Create an account for a new staff member
                </Text>
              </View>
              <ChevronRight />
            </PressRow>
          </Animated.View>
        )}

        <Animated.Text style={[styles.sectionTitle, listTitleIn]} accessibilityRole="header">
          {mode === 'devices' ? 'Devices in use' : 'Details'}
        </Animated.Text>

        <View style={styles.list}>
          {mode === 'devices' ? (
            c.devices.length > 0 ? (
              c.devices.map((d, i) => <DeviceRow key={d.id} device={d} index={i} onPress={() => c.openDevice(d.id)} />)
            ) : (
              <Text style={styles.empty}>No devices assigned.</Text>
            )
          ) : (
            <DetailRows staff={staff} />
          )}
        </View>

        <Animated.View style={offboardIn}>
          <OffboardButton onPress={c.confirmOffboarding} />
        </Animated.View>
      </ScrollView>

      {showAdmin && <AddUserSheet c={addUser} />}
      <SuccessToast message={addUser.toast} />
    </View>
  );
}

/** Offboarding button — a short warning shake on tap, then the confirm dialog. */
function OffboardButton({ onPress }: { onPress: () => void }) {
  const reduceMotion = useReducedMotion();
  const x = useSharedValue(0);
  const shake = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  const press = () => {
    if (!reduceMotion) {
      const step = { duration: 50, easing: ease.inOut };
      x.set(
        withSequence(
          withTiming(-6, step),
          withTiming(6, step),
          withTiming(-4, step),
          withTiming(4, step),
          withTiming(0, step),
        ),
      );
    }
    onPress();
  };

  return (
    <Animated.View style={[styles.offboardShadow, shake]}>
      <Pressable
        accessibilityRole="button"
        onPress={press}
        style={({ pressed }) => [styles.offboard, pressed && styles.offboardPressed]}>
        <VGradient stops={RETURN_STOPS} horizontal />
        <Text style={styles.offboardText}>Return all devices</Text>
      </Pressable>
    </Animated.View>
  );
}

/** 02 · "Devices in use" row — 68 tall; tap opens Device Detail (motion-spec §4.3). */
function DeviceRow({ device, index, onPress }: { device: Device; index: number; onPress: () => void }) {
  const entrance = useEntrance({ y: 80, fade: true }, spring.gentle, START + 100 + index * STAGGER);
  const pill = DEVICE_STATUS_PILL[device.status];
  return (
    <Animated.View style={entrance}>
      <PressRow label={`${device.model}, ${device.id}, ${pill.label} since ${device.since}`} onPress={onPress} style={styles.deviceRow}>
        <View style={styles.deviceTile}>{isDeviceKind(device.kind) && <DeviceIcon kind={device.kind} size={34} />}</View>
        <View style={styles.rowMain}>
          <Text style={styles.model} numberOfLines={1}>
            {device.model}
          </Text>
          <Text style={styles.rowMeta} numberOfLines={1}>
            {device.id}
          </Text>
        </View>
        <View style={styles.rowEnd}>
          <StatusPill label={pill.label} tone={pill.tone} />
          <Text style={styles.since}>Since {device.since}</Text>
        </View>
      </PressRow>
    </Animated.View>
  );
}

/** 03b · "Details" rows — information only, not tappable (motion-spec §4.4b). */
function DetailRows({ staff }: { staff: Staff }) {
  const status = STAFF_STATUS[staff.status];
  const rows: { icon: ReactNode; label: string; value: ReactNode }[] = [
    { icon: <CalendarIcon />, label: 'Date joined', value: staff.joined },
    { icon: <BuildingIcon />, label: 'Department', value: staff.department },
    { icon: <BriefcaseIcon />, label: 'Position', value: staff.position },
    { icon: <CheckCircleIcon />, label: 'Status', value: <StatusPill label={status.label} tone={status.tone} large /> },
  ];
  return rows.map((r, i) => <DetailRow key={r.label} index={i} {...r} />);
}

function DetailRow({ icon, label, value, index }: { icon: ReactNode; label: string; value: ReactNode; index: number }) {
  const entrance = useEntrance({ y: 24, fade: true }, spring.gentle, START + 120 + index * STAGGER);
  return (
    <Animated.View style={[styles.detailRow, entrance]} accessible accessibilityLabel={typeof value === 'string' ? `${label}: ${value}` : label}>
      <View style={styles.detailTile}>{icon}</View>
      <Text style={styles.detailLabel}>{label}</Text>
      {typeof value === 'string' ? (
        <Text style={styles.detailValue} numberOfLines={1}>
          {value}
        </Text>
      ) : (
        <View style={styles.detailBadge}>{value}</View>
      )}
    </Animated.View>
  );
}

/** Avatar with the presence pulse — 1.3s ease-in-out ping-pong (motion-spec §4.3). */
function Avatar({ initials, online }: { initials: string; online: boolean }) {
  const t = useSharedValue(0);
  useFocusLoop(() => {
    t.set(withRepeat(withTiming(1, { duration: 1300, easing: ease.inOut }), -1, true));
    return () => {
      cancelAnimation(t);
      t.set(0);
    };
  });

  const glow = useAnimatedStyle(() => ({ transform: [{ scale: interpolate(t.get(), [0, 1], [1, 190 / 160]) }] }));
  const dot = useAnimatedStyle(() => ({ transform: [{ scale: interpolate(t.get(), [0, 1], [1, 18 / 14]) }] }));

  return (
    <View style={styles.avatarArea}>
      <Animated.View style={[styles.glow, glow]}>
        <Glow size={160} blur={40} opacity={0.25} />
      </Animated.View>
      <View style={styles.ring} accessibilityLabel={`Avatar, ${online ? 'online' : 'offline'}`}>
        <Text style={styles.initials}>{initials}</Text>
      </View>
      {online && <Animated.View style={[styles.online, dot]} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PT.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24 },
  title: { fontFamily: Inter.medium, fontSize: 18, color: PT.ink },
  dots: { flexDirection: 'row', gap: 3 },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: PT.ink },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 14 },
  card: {
    height: 291,
    borderRadius: 32,
    borderCurve: 'continuous',
    overflow: 'hidden',
    alignItems: 'center',
    boxShadow: shadow.profileCard,
  },
  avatarArea: { marginTop: 45, width: 80, height: 80, alignItems: 'center', justifyContent: 'center' },
  // Glow (160 + 2×40 blur = 240 box) is centred 11px below the avatar's centre, as in Figma.
  glow: { position: 'absolute', top: 40 + 11 - 120, left: 40 - 120 },
  ring: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { fontFamily: Inter.semibold, fontSize: 22, color: PT.avatarInk },
  online: {
    position: 'absolute',
    left: 60,
    top: 66,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: PT.online,
    borderWidth: 2.5,
    borderColor: PT.white,
  },
  name: { marginTop: 70, fontFamily: Inter.semibold, fontSize: 20, color: PT.white },
  meta: { marginTop: 9, fontFamily: Inter.regular, fontSize: 12, color: 'rgba(255,255,255,0.8)' },
  sectionTitle: { marginTop: 26, marginLeft: 4, fontFamily: Inter.semibold, fontSize: 17, color: PT.ink },
  // Admin (own profile only): ADMIN badge on the card (05 style) and the Add user row, 68 tall like the device rows.
  adminPill: {
    marginTop: 10,
    height: 22,
    paddingHorizontal: 11,
    borderRadius: 11,
    backgroundColor: PT.blueSoft,
    justifyContent: 'center',
  },
  adminText: { fontFamily: Inter.bold, fontSize: 11, letterSpacing: 0.8, color: PT.gradBottom },
  adminRow: {
    marginTop: 11,
    height: 68,
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: PT.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 10,
    paddingRight: 14,
    gap: 12,
  },
  adminTile: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: PT.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adminRowTitle: { fontFamily: Inter.semibold, fontSize: 14, color: PT.gradBottom },
  list: { marginTop: 11, gap: 8 },
  empty: { paddingVertical: 16, textAlign: 'center', fontFamily: Inter.regular, fontSize: 14, color: PT.grey },
  deviceRow: {
    height: 68,
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: PT.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 10,
    paddingRight: 12,
    gap: 12,
  },
  deviceTile: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: PT.tile,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowMain: { flex: 1, gap: 4 },
  model: { fontFamily: Inter.semibold, fontSize: 14, color: PT.ink },
  rowMeta: { fontFamily: Inter.regular, fontSize: 12, color: PT.grey },
  rowEnd: { alignItems: 'flex-end', gap: 6 },
  since: { fontFamily: Inter.regular, fontSize: 11, color: PT.grey },
  detailRow: {
    height: 54,
    borderRadius: 18,
    borderCurve: 'continuous',
    backgroundColor: PT.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 8,
    paddingRight: 14,
  },
  detailTile: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: PT.tile,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailLabel: { flex: 1, marginLeft: 12, fontFamily: Inter.regular, fontSize: 13, color: PT.grey },
  detailValue: { flexShrink: 1, fontFamily: Inter.semibold, fontSize: 14, color: PT.ink, textAlign: 'right' },
  // Figma 03b (2026-11-19): the Status pill is centred vertically, 9 from the row's right edge (text values sit at 14).
  detailBadge: { marginRight: -5 },
  // Figma 03b btn/offboard: 350×55, r 24, red gradient, 8px below the last row, not pinned to the bottom.
  // The shadow sits on the outer view so the gradient's clipping doesn't cut it off.
  offboardShadow: {
    marginTop: 8,
    borderRadius: 24,
    borderCurve: 'continuous',
    boxShadow: '0px 4px 4px rgba(173, 8, 8, 0.76)',
  },
  offboard: {
    height: 55,
    borderRadius: 24,
    borderCurve: 'continuous',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  offboardPressed: { opacity: 0.85 },
  offboardText: { fontFamily: Inter.bold, fontSize: 14, color: PT.white },
});
