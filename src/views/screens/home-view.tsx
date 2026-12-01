import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spring } from '@/constants/motion';
import { Inter, PT, shadow } from '@/constants/peritrack';
import { useAddUserController } from '@/controllers/use-add-user-controller';
import { useHomeController } from '@/controllers/use-home-controller';
import { useEntrance } from '@/hooks/use-entrance';
import type { DeviceCategory } from '@/models/device';
import { AddUserSheet } from '@/views/components/add-user-sheet';
import { BottomNav } from '@/views/components/bottom-nav';
import { DeviceCard } from '@/views/components/device-card';
import { BellButton } from '@/views/components/header-buttons';
import { AddUserIcon } from '@/views/components/line-icons';
import { SuccessToast } from '@/views/components/toast';

/** Entrance starts 0.15s after mount (docs/motion-spec.md §4.2). */
const START = 150;
/** Per-card stagger; cards "fall into place" row by row. */
const STAGGER = 40;
const GAP = 12;
const SIDE = 20;
const MAX_GRID = 430;

/**
 * VIEW · 01 Staff & Devices, and 05 Admin for admins (ADMIN pill, Add user, sheet, toast).
 * Layout and motion only; data and actions come from the controllers.
 */
export default function HomeView() {
  const c = useHomeController();
  const addUser = useAddUserController();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const gridWidth = Math.min(width, MAX_GRID);
  const cardWidth = (gridWidth - SIDE * 2 - GAP) / 2;

  const titleIn = useEntrance({ y: 12, fade: true }, spring.gentle, START);
  const adminIn = useEntrance({ fade: true }, spring.gentle, START);

  return (
    <View style={styles.screen}>
      <StatusBar style={addUser.open ? 'light' : 'dark'} />

      {/* Fixed header */}
      <View style={[styles.header, { paddingTop: insets.top + 16, width: gridWidth }]}>
        <View style={styles.brandRow}>
          <View style={styles.brandLeft}>
            <Text style={styles.brand} accessibilityRole="header">
              PeriTrack
            </Text>
            {c.isAdmin && (
              <Animated.View style={[styles.adminPill, adminIn]}>
                <Text style={styles.adminText}>ADMIN</Text>
              </Animated.View>
            )}
          </View>
          <BellButton />
        </View>

        {c.isAdmin && (
          <Animated.View style={[styles.addRow, adminIn]}>
            <Pressable
              accessibilityRole="button"
              onPress={addUser.openSheet}
              style={({ pressed }) => [styles.addUser, pressed && styles.pressed]}>
              <AddUserIcon />
              <Text style={styles.addUserText}>Add user</Text>
            </Pressable>
          </Animated.View>
        )}

        <Animated.Text style={[styles.title, titleIn]} accessibilityRole="header">
          Devices
        </Animated.Text>
      </View>

      {/* Scrolling device grid */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.grid, { width: gridWidth }]}
        showsVerticalScrollIndicator={false}>
        {c.categories.map((d, i) => (
          <GridCard
            key={d.id}
            device={d}
            index={i}
            width={cardWidth}
            onPress={() => c.openCategory(d.id)}
          />
        ))}
      </ScrollView>

      <BottomNav onProfile={c.openMyProfile} onScan={c.openScan} fabDelay={START} />

      {c.isAdmin && <AddUserSheet c={addUser} />}
      <SuccessToast message={addUser.toast} />
    </View>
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
  // Figma: grid starts y +90 with row gap 48 → 12, i.e. each lower row starts a further 36px down.
  const entrance = useEntrance({ y: 90 + row * 36, fade: true }, spring.gentle, START + index * STAGGER);

  return (
    <Animated.View style={[{ width }, entrance]}>
      <DeviceCard kind={device.id} name={device.name} onPress={onPress} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PT.bg, alignItems: 'center' },
  header: { paddingHorizontal: 24 },
  brandRow: {
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginRight: 2,
  },
  brandLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brand: {
    fontFamily: Inter.semibold,
    fontSize: 28,
    letterSpacing: -0.56,
    color: PT.ink,
  },
  adminPill: {
    height: 22,
    paddingHorizontal: 11,
    borderRadius: 11,
    backgroundColor: PT.blueSoft,
    justifyContent: 'center',
    marginTop: 3,
  },
  adminText: { fontFamily: Inter.bold, fontSize: 11, letterSpacing: 0.8, color: PT.gradBottom },
  addRow: { marginTop: 10, alignItems: 'flex-end', marginRight: -2 },
  addUser: {
    height: 32,
    paddingLeft: 12,
    paddingRight: 11,
    borderRadius: 16,
    backgroundColor: PT.white,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    boxShadow: shadow.row,
  },
  addUserText: { fontFamily: Inter.semibold, fontSize: 13, color: PT.gradBottom },
  pressed: { opacity: 0.8, transform: [{ scale: 0.97 }] },
  title: { marginLeft: -2, fontFamily: Inter.semibold, fontSize: 20, lineHeight: 24, color: PT.ink },
  scroll: { flex: 1, alignSelf: 'stretch' },
  grid: {
    alignSelf: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GAP,
    paddingHorizontal: SIDE,
    paddingTop: 12, // 12 between "Devices" and the first row, on both 01 and 05
    // Last card clears the FAB.
    paddingBottom: 120,
  },
});
