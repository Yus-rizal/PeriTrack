import { BlurTargetView } from 'expo-blur';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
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
import { useDeviceController } from '@/controllers/use-device-controller';
import { useEntrance } from '@/hooks/use-entrance';
import { useFocusLoop } from '@/hooks/use-focus-loop';
import type { DeviceStatus } from '@/models/device';
import { PencilIcon } from '@/views/components/line-icons';
import { SuccessToast } from '@/views/components/toast';
import { BottomBlur, type BlurTarget } from '@/views/components/bottom-blur';
import { ChevronLeft, Glow, HERO_STOPS, RoundButton, VGradient } from '@/views/components/primitives';

const START = 100; // BOUNCY, after 0.1s (motion-spec §4.4)

const STATUS_PILL: Record<DeviceStatus, { label: string; bg: string; fg: string }> = {
  spare: { label: 'Spare', bg: PT.amberBg, fg: PT.amber },
  'in-use': { label: 'In use', bg: PT.inUseBg, fg: PT.inUseText },
  faulty: { label: 'Faulty', bg: PT.dangerBg, fg: PT.danger },
};

const ASSIGNEE_STOPS: [number, string][] = [
  [0, '#DCE8F2'],
  [1, '#B8CEDF'],
];

/** VIEW · 03 Device Detail */
export default function DeviceDetailView() {
  const { device, facts, printer, toast, assignee, statuses, status, setStatus, back, openAssignee, openEdit } =
    useDeviceController();
  const insets = useSafeAreaInsets();
  const blurTarget: BlurTarget = useRef<ComponentRef<typeof View>>(null);

  const glowIn = useEntrance({ fade: true }, spring.bouncy, START);
  const dotsIn = useEntrance({ fade: true }, spring.bouncy, START + 40);
  const chipIn = useEntrance({ x: -120, fade: true }, spring.bouncy, START + 80);
  const statusIn = useEntrance({ x: 160, fade: true }, spring.bouncy, START + 80);
  const cardIn = useEntrance({ y: 300 }, spring.bouncy, START + 120);

  const pill = STATUS_PILL[status];

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      {/* Android blurs only what's inside a BlurTargetView (expo-blur, SDK 58). */}
      <BlurTargetView ref={blurTarget} style={StyleSheet.absoluteFill}>
        <VGradient stops={HERO_STOPS} />
      </BlurTargetView>
      {/* Figma 03 bottom-blur: the same progressive blur as Device Users, behind the card (bottom 113px). */}
      <BottomBlur target={blurTarget} style={styles.bottomBlur} />

      <View style={[styles.body, { paddingTop: insets.top + 11, paddingBottom: Math.max(insets.bottom, 16) }]}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
            {device.model}
          </Text>
          <RoundButton label="Back" onPress={back} elevated={false} style={styles.back}>
            <ChevronLeft />
          </RoundButton>
          <RoundButton label="Edit device" onPress={openEdit} elevated={false} style={styles.edit}>
            <PencilIcon />
          </RoundButton>
        </View>

        {/* Hero area: breathing glow (the Figma frame has no device photo yet) */}
        <View style={styles.heroArea}>
          <Animated.View style={glowIn}>
            <BreathingGlow />
          </Animated.View>
        </View>

        <Animated.View style={[styles.carousel, dotsIn]} accessibilityLabel="Photo 2 of 4">
          <View style={styles.cDot} />
          <View style={styles.cActive}>
            <View style={styles.cActiveInner} />
          </View>
          <View style={styles.cDot} />
          <View style={styles.cDot} />
        </Animated.View>

        <View style={styles.chipsRow}>
          <Animated.View style={[styles.categoryChip, chipIn]}>
            <Text style={styles.categoryText} numberOfLines={1}>
              {device.chip}
            </Text>
          </Animated.View>
          <Animated.View style={[styles.statusRow, statusIn]} accessibilityRole="radiogroup">
            {statuses.map((s) => {
              const selected = s.key === status;
              return (
                <Pressable
                  key={s.key}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  accessibilityLabel={s.label}
                  onPress={() => setStatus(s.key)}
                  hitSlop={6}
                  style={[styles.statusChip, selected && styles.statusChipOn]}>
                  <Text style={[styles.statusText, selected && styles.statusTextOn]}>{s.label}</Text>
                </Pressable>
              );
            })}
          </Animated.View>
        </View>

        {/* Assignment card → User Device Details */}
        <Animated.View style={[styles.cardWrap, cardIn]}>
          <Pressable
            accessibilityRole={assignee ? 'button' : undefined}
            accessibilityLabel={assignee ? `Assigned to ${assignee.name}. Open details` : 'Not assigned'}
            disabled={!assignee}
            onPress={openAssignee}
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}>
            <View style={styles.assignee}>
              <VGradient stops={ASSIGNEE_STOPS} />
              <View style={styles.assigneeAvatar}>
                <Text style={styles.assigneeInitials}>{assignee?.initials ?? '—'}</Text>
              </View>
              <Text style={styles.assigneeName} numberOfLines={1}>
                {assignee?.name ?? 'Unassigned'}
              </Text>
              <Text style={styles.assigneeDept} numberOfLines={1}>
                {/* Printers are shared, so show the department that owns it. */}
                {assignee?.department ?? (printer ? device.department : undefined) ?? device.location}
              </Text>
              <View style={[styles.pill, { backgroundColor: pill.bg }]}>
                <Text style={[styles.pillText, { color: pill.fg }]}>● {pill.label}</Text>
              </View>
            </View>

            <View style={styles.cardMain}>
              <Text style={styles.cardTitle}>{printer ? 'Printer details' : assignee ? 'Assigned' : 'In stock'}</Text>
              <View style={styles.metaList}>
                {facts.map((f) => (
                  <MetaTile key={f.label} label={f.label} value={f.value} secret={f.secret} />
                ))}
              </View>
            </View>
          </Pressable>

        </Animated.View>
      </View>

      {/* After Edit Device → Save (motion-spec §4.4c) */}
      <SuccessToast message={toast} />
    </View>
  );
}

function MetaTile({ label, value, secret = false }: { label: string; value: string; secret?: boolean }) {
  // A secret row (printer password) shows dots until tapped; tapping again hides it.
  const [shown, setShown] = useState(false);
  const text = (
    <>
      <Text style={styles.metaLabel}>{label}</Text>
      <Text style={[styles.metaValue, secret && styles.metaValueSecret]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
        {secret && !shown ? '••••••••' : value}
      </Text>
    </>
  );
  if (!secret) return <View style={styles.metaTile}>{text}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={shown ? `${label}: ${value}. Tap to hide` : `${label} hidden. Tap to show`}
      onPress={() => setShown((v) => !v)}
      style={({ pressed }) => [styles.metaTile, pressed && styles.metaPressed]}>
      {text}
      <Text style={styles.metaShow}>{shown ? 'Hide' : 'Show'}</Text>
    </Pressable>
  );
}

/** Glow breathe — 2s ease-in-out ping-pong: 300 → 350px, opacity 1 → 0.7 (motion-spec §4.4). */
function BreathingGlow() {
  const t = useSharedValue(0);
  useFocusLoop(() => {
    t.set(withRepeat(withTiming(1, { duration: 2000, easing: ease.inOut }), -1, true));
    return () => {
      cancelAnimation(t);
      t.set(0);
    };
  });
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(t.get(), [0, 1], [1, 0.7]),
    transform: [{ scale: interpolate(t.get(), [0, 1], [1, 350 / 300]) }],
  }));
  return (
    <Animated.View style={style}>
      <Glow size={300} blur={60} opacity={0.18} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PT.heroBottom },
  bottomBlur: { height: 113 },
  body: { flex: 1, paddingHorizontal: 20 },
  // Back sits above the title so the centred title can never cover its touch area.
  header: { height: 46, justifyContent: 'center', zIndex: 2 },
  back: { position: 'absolute', left: 4, zIndex: 2 },
  // 03: white pencil button mirrors Back on the right (x 320, y 58).
  edit: { position: 'absolute', right: 4, zIndex: 2 },
  title: { marginHorizontal: 56, textAlign: 'center', fontFamily: Inter.medium, fontSize: 18, color: PT.white },
  heroArea: { flex: 1, alignItems: 'center', justifyContent: 'center', overflow: 'visible' },
  carousel: { flexDirection: 'row', alignItems: 'center', alignSelf: 'center', gap: 6, height: 14 },
  cDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.7)' },
  cActive: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: PT.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cActiveInner: { width: 6, height: 6, borderRadius: 3, backgroundColor: PT.navy },
  // 03 (2026-11-20): the chips sit 3 below the dots and 8 above the card.
  chipsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 3, gap: 8 },
  categoryChip: {
    height: 40,
    minWidth: 150,
    paddingHorizontal: 18,
    borderRadius: 20,
    backgroundColor: PT.navy,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 1,
  },
  categoryText: { fontFamily: Inter.medium, fontSize: 14, color: PT.white },
  statusRow: { flexDirection: 'row', gap: 18 },
  statusChip: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: PT.white,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusChipOn: { backgroundColor: PT.white },
  statusText: { fontFamily: Inter.medium, fontSize: 9.5, color: PT.white },
  statusTextOn: { fontFamily: Inter.semibold, color: PT.ink },
  // Figma 03 (2026-11-20): card 358×319 with seven compact rows; the panel sits top-left; no ↗ button.
  cardWrap: { marginTop: 8, marginHorizontal: -4 },
  card: {
    // 319 tall with the seven standard rows; printers have nine, so the card grows to fit them.
    minHeight: 319,
    paddingBottom: 14,
    borderRadius: 28,
    borderCurve: 'continuous',
    backgroundColor: PT.white,
    boxShadow: shadow.card,
    flexDirection: 'row',
    paddingLeft: 9,
    paddingTop: 16,
  },
  cardPressed: { transform: [{ scale: 0.98 }] },
  // Panel 96×172, 9 from the card's left and 16 from its top.
  assignee: {
    width: 96,
    height: 172,
    borderRadius: 18,
    borderCurve: 'continuous',
    overflow: 'hidden',
    alignItems: 'center',
  },
  assigneeAvatar: {
    marginTop: 11,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  assigneeInitials: { fontFamily: Inter.semibold, fontSize: 18, color: PT.avatarInk },
  assigneeName: { marginTop: 4, fontFamily: Inter.medium, fontSize: 12, color: PT.ink, paddingHorizontal: 4 },
  assigneeDept: { fontFamily: Inter.regular, fontSize: 11, color: PT.grey, paddingHorizontal: 4 },
  pill: { marginTop: 8, width: 64, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  pillText: { fontFamily: Inter.medium, fontSize: 10 },
  // "Assigned" sits 12 from the card top; rows start 34 down, 12 right of the panel.
  cardMain: { flex: 1, paddingLeft: 12 },
  cardTitle: { marginTop: -4, marginLeft: 5, fontFamily: Inter.semibold, fontSize: 16, lineHeight: 19, color: PT.ink },
  metaList: { marginTop: 3, gap: 5 },
  metaTile: {
    width: 186,
    height: 35,
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: PT.metaBg,
    justifyContent: 'center',
    paddingHorizontal: 8,
    gap: 1,
  },
  metaLabel: { fontFamily: Inter.regular, fontSize: 10, lineHeight: 12, color: PT.grey },
  metaValue: { fontFamily: Inter.semibold, fontSize: 12, lineHeight: 15, color: PT.ink },
  metaValueSecret: { paddingRight: 30 },
  metaPressed: { opacity: 0.7 },
  metaShow: { position: 'absolute', right: 8, fontFamily: Inter.semibold, fontSize: 10, color: PT.linkBlue },
});
