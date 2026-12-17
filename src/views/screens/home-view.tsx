import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spring } from '@/constants/motion';
import { Inter, PT } from '@/constants/peritrack';
import { useHomeController, type WeekDay } from '@/controllers/use-home-controller';
import { useEntrance } from '@/hooks/use-entrance';
import type { DeviceCategory } from '@/models/device';
import { BottomNav, useNavHeight } from '@/views/components/bottom-nav';
import { DeviceTile, TILE } from '@/views/components/device-tile';
import { BellButton } from '@/views/components/header-buttons';
import { Glow, HERO_STOPS, VGradient } from '@/views/components/primitives';

/** Entrance starts 0.15s after mount (docs/motion-spec.md §4.2). */
const START = 150;
/** Per-tile stagger; tiles "fall into place" row by row. */
const STAGGER = 40;
const CHIP_STAGGER = 30;
const MAX_WIDTH = 430;
// Device tiles: five 56px tiles per row, 10 apart, rows 6 apart; the last three sit centred.
const PER_ROW = 5;
const TILE_GAP = 10;
const ROW_GAP = 6;
/** The scan FAB's ring rises this far above the nav's top edge. */
const FAB_RISE = 42;

/** Vertical rhythm of the two Figma frames: "01c · Staff (Dashboard)" and "Admin (Dashboard)". */
const LAYOUT = {
  staff: { helloSize: 28, helloLine: 34, quoteGap: 2, card: 12, devices: 13, tickets: 21, ticketCards: 9 },
  admin: { helloSize: 23, helloLine: 28, quoteGap: 1, card: 4, devices: 17, tickets: 26, ticketCards: 17 },
} as const;

/** Ticket cards are blank placeholders in Figma; there is no ticket data or ticket list screen yet. */
const TICKET_PLACEHOLDERS = [0, 1, 2, 3];

/** Room above and below the ticket cards so the scroller doesn't clip their shadow. */
const TICKET_BLEED = 8;

const QUOTE = 'A well-tracked device is a well-protected one.';

/**
 * VIEW · 01 Staff & Devices (Figma "01c · Staff (Dashboard)" / "Admin (Dashboard)": same content, the admin header
 * is a little tighter). Layout and motion only; data and actions come from the controller.
 */
export default function HomeView() {
  const c = useHomeController();
  const insets = useSafeAreaInsets();
  const navHeight = useNavHeight();
  const { width } = useWindowDimensions();
  const pageWidth = Math.min(width, MAX_WIDTH);
  const l = c.isAdmin ? LAYOUT.admin : LAYOUT.staff;

  const headerIn = useEntrance({ y: 12, fade: true }, spring.gentle, START);
  const summaryIn = useEntrance({ y: 20, fade: true }, spring.gentle, START + 40);
  const titleIn = useEntrance({ y: 12, fade: true }, spring.gentle, START + 80);
  const ticketsIn = useEntrance({ y: 40, fade: true }, spring.gentle, START + 200);

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      {/* Fixed top: greeting and summary card */}
      <View style={[styles.top, { paddingTop: insets.top + 8, width: pageWidth }]}>
        <Animated.View style={[styles.greetingRow, headerIn]}>
          <View style={styles.greetingText}>
            <Text style={styles.greeting}>{c.greeting}</Text>
            <Text
              style={[
                styles.hello,
                { fontSize: l.helloSize, lineHeight: l.helloLine, letterSpacing: l.helloSize * -0.02 },
              ]}
              accessibilityRole="header"
              numberOfLines={1}>
              Hello, {c.firstName}
            </Text>
            <Text style={[styles.quote, { marginTop: l.quoteGap }]}>{QUOTE}</Text>
          </View>
          <View style={styles.bell}>
            <BellButton />
          </View>
        </Animated.View>

        <Animated.View style={[styles.summaryShadow, { marginTop: l.card }, summaryIn]}>
          <SummaryCard name={c.userName} initials={c.initials} week={c.week} onPress={c.openMyProfile} />
        </Animated.View>
      </View>

      {/* Devices and tickets fit a tall phone; on shorter ones they scroll under the nav */}
      <ScrollView
        style={[styles.body, { width: pageWidth }]}
        contentContainerStyle={{ paddingTop: l.devices, paddingBottom: navHeight + FAB_RISE + 20 }}
        showsVerticalScrollIndicator={false}
        scrollEnabled={false}>
        <Animated.Text style={[styles.title, styles.titleInset, titleIn]} accessibilityRole="header">
          Devices
        </Animated.Text>
        <View style={styles.tiles}>
          {c.categories.map((d, i) => (
            <GridTile key={d.id} device={d} index={i} onPress={() => c.openCategory(d.id)} />
          ))}
        </View>

        <Animated.View style={[{ marginTop: l.tickets }, ticketsIn]}>
          <View style={[styles.ticketHeader, styles.titleInset]}>
            <Text style={styles.title} accessibilityRole="header">
              Device Ticket issue
            </Text>
            {/* Not a button yet: Figma has no ticket list screen to open. */}
            <Text style={styles.seeMore}>See more..</Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{ marginTop: l.ticketCards - TICKET_BLEED }}
            contentContainerStyle={styles.tickets}>
            {TICKET_PLACEHOLDERS.map((n) => (
              <View key={n} style={styles.ticket} />
            ))}
          </ScrollView>
        </Animated.View>
      </ScrollView>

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

function GridTile({ device, index, onPress }: { device: DeviceCategory; index: number; onPress: () => void }) {
  const row = Math.floor(index / PER_ROW);
  // Tiles "fall into place": the lower row starts a further 36px down.
  const entrance = useEntrance({ y: 90 + row * 36, fade: true }, spring.gentle, START + 120 + index * STAGGER);

  return (
    <Animated.View style={entrance}>
      <DeviceTile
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
  hello: { fontFamily: Inter.semibold, color: PT.ink },
  quote: { fontFamily: Inter.regular, fontSize: 11, lineHeight: 14, color: PT.navIcon },
  bell: { marginTop: 12, marginRight: 6 },

  // Summary card (350×196, r28, hero gradient).
  summaryShadow: {
    marginHorizontal: -6,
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
    left: 20,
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

  body: { flex: 1 },
  title: { fontFamily: Inter.semibold, fontSize: 16, lineHeight: 19, color: PT.ink },
  titleInset: { paddingLeft: 22 },

  tiles: {
    alignSelf: 'center',
    width: PER_ROW * TILE + (PER_ROW - 1) * TILE_GAP,
    marginTop: 5,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: TILE_GAP,
    rowGap: ROW_GAP,
  },

  ticketHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingRight: 8 },
  seeMore: { fontFamily: Inter.medium, fontSize: 12, lineHeight: 15, color: '#1981FE' },
  tickets: { gap: 13, paddingHorizontal: 13, paddingVertical: TICKET_BLEED },
  // Figma glass effect, approximated: white rim and soft inner glow over the page colour.
  ticket: {
    width: 95,
    height: 165,
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: '#F2F3F5',
    boxShadow:
      '3px 4px 6px rgba(0, 0, 0, 0.25), inset 1px 1px 1px rgba(255, 255, 255, 1), inset -2px -2px 8px rgba(255, 255, 255, 0.9)',
  },
});
