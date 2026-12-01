import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ease, spring } from '@/constants/motion';
import { Inter, PT, shadow } from '@/constants/peritrack';
import { useProfileController } from '@/controllers/use-profile-controller';
import { useEntrance } from '@/hooks/use-entrance';
import { useFocusLoop } from '@/hooks/use-focus-loop';
import { isDeviceKind, type Device } from '@/models/device';
import type { Staff, StaffStatus } from '@/models/staff';
import { DeviceIcon } from '@/views/components/device-icon';
import { BriefcaseIcon, BuildingIcon, CalendarIcon, CheckCircleIcon } from '@/views/components/line-icons';
import { DEVICE_STATUS_PILL, PressRow, StatusPill, type PillTone } from '@/views/components/list-parts';
import { ChevronLeft, Glow, HERO_STOPS, RoundButton, VGradient } from '@/views/components/primitives';

const START = 100; // GENTLE, after 0.1s (motion-spec §4.3)
const STAGGER = 40;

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
  const { staff } = c;
  const insets = useSafeAreaInsets();

  const titleIn = useEntrance({ fade: true }, spring.gentle, START);
  const cardIn = useEntrance({ y: 40, fade: true }, spring.gentle, START + 50);
  const listTitleIn = useEntrance({ y: 80, fade: true }, spring.gentle, START + 100);
  const offboardIn = useEntrance({ y: 140, fade: true }, spring.gentle, START + 150);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 7 }]}>
      <StatusBar style="dark" />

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
        </Animated.View>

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
          <Pressable
            accessibilityRole="button"
            onPress={c.confirmOffboarding}
            style={({ pressed }) => [styles.offboard, pressed && { backgroundColor: '#FFF5F5' }]}>
            <Text style={styles.offboardText}>Start offboarding · return all devices</Text>
          </Pressable>
        </Animated.View>
      </ScrollView>
    </View>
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
  // Figma 02 / 03b: the button follows the list (18px below the last row), it isn't pinned to the bottom.
  offboard: {
    marginTop: 18,
    height: 54,
    borderRadius: 27,
    backgroundColor: PT.white,
    borderWidth: 1,
    borderColor: PT.dangerBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  offboardText: { fontFamily: Inter.medium, fontSize: 14, color: PT.danger },
});
