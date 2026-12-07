import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spring } from '@/constants/motion';
import { Inter, PT } from '@/constants/peritrack';
import { useHomeController, type WeekDay } from '@/controllers/use-home-controller';
import { useEntrance } from '@/hooks/use-entrance';
import type { DeviceCategory } from '@/models/device';
import { BottomNav } from '@/views/components/bottom-nav';
import { DeviceCard } from '@/views/components/device-card';
import { BellButton } from '@/views/components/header-buttons';
import { Glow, HERO_STOPS, VGradient } from '@/views/components/primitives';

/** Entrance starts 0.15s after mount (docs/motion-spec.md §4.2). */
const START = 150;
/** Per-card stagger; cards "fall into place" row by row. */
const STAGGER = 40;
const CHIP_STAGGER = 30;
const MAX_WIDTH = 430;
// Figma 01c: grey panel is 380 wide on a 390 screen; cards sit 29 in, 20 apart, rows 14 apart.
const PANEL_SIDE = 5;
const GRID_SIDE = 29;
const COL_GAP = 20;
const ROW_GAP = 14;

const QUOTE = 'A well-tracked device is a well-protected one.';

/**
 * VIEW · 01 Staff & Devices (Figma "01c · Staff & Devices (Dashboard)" / "admin Dashboard": the same screen
 * for everyone). Layout and motion only; data and actions come from the controller.
 */
export default function HomeView() {
  const c = useHomeController();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const pageWidth = Math.min(width, MAX_WIDTH);
  const panelWidth = pageWidth - PANEL_SIDE * 2;
  const cardWidth = (panelWidth - GRID_SIDE * 2 - COL_GAP) / 2;

  const headerIn = useEntrance({ y: 12, fade: true }, spring.gentle, START);
  const summaryIn = useEntrance({ y: 20, fade: true }, spring.gentle, START + 40);
  const titleIn = useEntrance({ y: 12, fade: true }, spring.gentle, START + 80);
  const panelIn = useEntrance({ y: 40, fade: true }, spring.gentle, START + 80);

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      {/* Fixed top: greeting, summary card, "Devices" */}
      <View style={[styles.top, { paddingTop: insets.top + 8, width: pageWidth }]}>
        <Animated.View style={[styles.greetingRow, headerIn]}>
          <View style={styles.greetingText}>
            <Text style={styles.greeting}>{c.greeting}</Text>
            <View style={styles.helloRow}>
              <Text style={styles.hello} accessibilityRole="header" numberOfLines={1}>
                Hello, {c.firstName}
              </Text>
            </View>
            <Text style={styles.quote}>{QUOTE}</Text>
          </View>
          <View style={styles.bell}>
            <BellButton />
          </View>
        </Animated.View>

        <Animated.View style={[styles.summaryShadow, summaryIn]}>
          <SummaryCard name={c.userName} initials={c.initials} week={c.week} onPress={c.openMyProfile} />
        </Animated.View>

        <Animated.View style={[styles.titleRow, titleIn]}>
          <Text style={styles.title} accessibilityRole="header">
            Devices
          </Text>
        </Animated.View>
      </View>

      {/* Grey panel; the device grid scrolls inside it */}
      <Animated.View style={[styles.panel, { width: panelWidth }, panelIn]}>
        <ScrollView contentContainerStyle={styles.grid} showsVerticalScrollIndicator={false}>
          {c.categories.map((d, i) => (
            <GridCard key={d.id} device={d} index={i} width={cardWidth} onPress={() => c.openCategory(d.id)} />
          ))}
        </ScrollView>
      </Animated.View>

      <BottomNav active="home" onStock={c.openStock} onScan={c.openScan} fabDelay={START} />
    </View>
  );
}

/** Blue card: avatar, the user's name and this week's day chips (today highlighted). Tapping it opens your profile. */
function SummaryCard({
  name,
  initials,
  week,
  onPress,
}: {
  name: string;
  initials: string;
  week: WeekDay[];
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}, open your profile`}
      onPress={onPress}
      style={({ pressed }) => [styles.summary, pressed && styles.summaryPressed]}>
      <VGradient stops={HERO_STOPS} />
      <View style={styles.summaryGlow}>
        <Glow size={180} blur={45} opacity={0.28} />
      </View>

      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initials}</Text>
      </View>
      <Text style={styles.summaryName} numberOfLines={1}>
        {name}
      </Text>

      <View style={styles.chips} accessibilityLabel="This week">
        {week.map((d, i) => (
          <DayChip key={d.key} day={d} index={i} />
        ))}
      </View>
    </Pressable>
  );
}

function DayChip({ day, index }: { day: WeekDay; index: number }) {
  const entrance = useEntrance({ y: 8, fade: true }, spring.gentle, START + 120 + index * CHIP_STAGGER);
  return (
    <Animated.View
      accessibilityLabel={`${day.day} ${day.date}${day.isToday ? ', today' : ''}`}
      style={[styles.chip, day.isToday && styles.chipToday, entrance]}>
      <Text style={[styles.chipDay, day.isToday && styles.chipDayToday]}>{day.day}</Text>
      <Text style={[styles.chipDate, day.isToday && styles.chipDateToday]}>{day.date}</Text>
    </Animated.View>
  );
}

function GridCard({
  device,
  index,
  width,
  onPress,
}: {
  device: DeviceCategory;
  index: number;
  width: number;
  onPress: () => void;
}) {
  const row = Math.floor(index / 2);
  // Cards "fall into place": each lower row starts a further 36px down.
  const entrance = useEntrance({ y: 90 + row * 36, fade: true }, spring.gentle, START + 120 + index * STAGGER);

  return (
    <Animated.View style={[{ width }, entrance]}>
      <DeviceCard
        kind={device.id}
        name={device.name}
        inUse={device.inUse}
        other={(device.spare ?? 0) + (device.repair ?? 0)}
        onPress={onPress}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PT.bg, alignItems: 'center' },
  top: { paddingHorizontal: 20 },

  // Greeting block (Figma y 52 / 67 / 103) with the bell at the right (y 64).
  greetingRow: { flexDirection: 'row', alignItems: 'flex-start', paddingLeft: 5 },
  greetingText: { flex: 1 },
  greeting: { fontFamily: Inter.regular, fontSize: 13, lineHeight: 16, color: PT.navIcon },
  helloRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  hello: {
    flexShrink: 1,
    fontFamily: Inter.semibold,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.56,
    color: PT.ink,
  },
  quote: { marginTop: 2, fontFamily: Inter.regular, fontSize: 11, lineHeight: 14, color: PT.navIcon },
  bell: { marginTop: 12, marginRight: 6 },

  // Summary card (350×196, r28, hero gradient).
  summaryShadow: {
    marginTop: 12,
    borderRadius: 28,
    borderCurve: 'continuous',
    boxShadow: '0 12px 28px rgba(13, 36, 51, 0.12)',
  },
  summary: {
    height: 196,
    borderRadius: 28,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  summaryPressed: { opacity: 0.92, transform: [{ scale: 0.99 }] },
  // Glow ellipse (180, blur 45) centred at (60, 50) of the card.
  summaryGlow: { position: 'absolute', left: 60 - 135, top: 50 - 135 },
  avatar: {
    position: 'absolute',
    left: 18,
    top: 18,
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: Inter.semibold, fontSize: 28, color: PT.heroBottom },
  summaryName: {
    position: 'absolute',
    left: 116,
    right: 18,
    top: 50,
    fontFamily: Inter.semibold,
    fontSize: 24,
    lineHeight: 29,
    color: PT.white,
  },
  chips: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 116,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  chip: {
    width: 40,
    height: 64,
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.55)',
    alignItems: 'center',
    paddingTop: 13,
  },
  chipToday: {
    backgroundColor: PT.white,
    borderColor: PT.white,
    boxShadow: '0 4px 10px rgba(13, 36, 51, 0.18)',
  },
  chipDay: { fontFamily: Inter.medium, fontSize: 10, lineHeight: 12, color: 'rgba(255, 255, 255, 0.85)' },
  chipDayToday: { color: PT.grey },
  chipDate: { marginTop: 6, fontFamily: Inter.semibold, fontSize: 16, lineHeight: 19, color: PT.white },
  chipDateToday: { color: PT.gradBottom },

  // "Devices" (Figma y 344). Add user moved to the admin's own profile (2026-12-07).
  titleRow: {
    marginTop: 15,
    height: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 4,
  },
  title: { fontFamily: Inter.semibold, fontSize: 20, lineHeight: 24, color: PT.ink },

  // Grey panel (Figma list-bg #E8EDF2, top corners rounded); runs under the bottom nav.
  panel: {
    flex: 1,
    marginTop: 4,
    backgroundColor: PT.tile,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: COL_GAP,
    rowGap: ROW_GAP,
    paddingHorizontal: GRID_SIDE,
    paddingTop: 10,
    // Last card clears the nav and FAB.
    paddingBottom: 130,
  },
});
