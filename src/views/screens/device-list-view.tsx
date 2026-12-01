import { StatusBar } from 'expo-status-bar';
import { Image } from 'expo-image';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spring } from '@/constants/motion';
import { Inter, PT, shadow } from '@/constants/peritrack';
import { useDeviceListController, type DeviceListRow } from '@/controllers/use-device-list-controller';
import { useEntrance } from '@/hooks/use-entrance';
import { DeviceIcon } from '@/views/components/device-icon';
import { Dropdown } from '@/views/components/dropdown';
import { ChevronRight, SearchIcon } from '@/views/components/line-icons';
import { DEVICE_STATUS_PILL, InitialsAvatar, PressRow } from '@/views/components/list-parts';
import { ChevronLeft, RoundButton } from '@/views/components/primitives';

// 3D funnel icon (from filter.jpeg), cropped to its rounded square: assets/images/filter.
const FILTER_ICON = require('@/assets/images/filter/filter.png');

const START = 100;
const STAGGER = 40;

const rowLayout = LinearTransition.springify().mass(1).stiffness(100).damping(15);

/** VIEW · 01b Device users list — who holds each device of one type (motion-spec §4.2b). */
export default function DeviceListView() {
  const c = useDeviceListController();
  const insets = useSafeAreaInsets();

  const headerIn = useEntrance({ y: 12, fade: true }, spring.gentle, START);
  const searchIn = useEntrance({ fade: true }, spring.gentle, START + 40);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 11 }]}>
      <StatusBar style="dark" />

      <View style={styles.top}>
        <RoundButton label="Back" onPress={c.back}>
          <ChevronLeft />
        </RoundButton>

        <Animated.View style={[styles.heading, headerIn]}>
          <View style={styles.iconTile}>
            <DeviceIcon kind={c.category.id} size={40} />
          </View>
          <Text style={styles.title} accessibilityRole="header" numberOfLines={1}>
            {c.category.name}
          </Text>

          {/* 01b header actions (Figma 2026-11-28): "Add Laptop" pill, 7 apart from the filter icon at the right edge. */}
          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={c.addDevice}
              style={({ pressed }) => [styles.addBtn, pressed && styles.addBtnPressed]}>
              <Text style={styles.addText}>{c.addLabel}</Text>
            </Pressable>
            <Dropdown
              label="Filter"
              value={c.filter}
              onChange={c.setFilter}
              menuWidth={220}
              menuAlign="right"
              optionGap={4}
              options={c.filters.map((f) => ({ value: f.value, label: f.label, detail: f.detail }))}
              trigger={
                <View style={styles.filterBtn}>
                  <Image source={FILTER_ICON} style={styles.filterIcon} contentFit="contain" />
                  {c.filter !== 'all' && <View style={styles.filterDot} />}
                </View>
              }
            />
          </View>
        </Animated.View>

        <Animated.View style={[styles.search, searchIn]}>
          <SearchIcon />
          <TextInput
            style={styles.searchInput}
            value={c.query}
            onChangeText={c.setQuery}
            placeholder="Search staff or asset name"
            placeholderTextColor={PT.grey}
            autoCorrect={false}
            returnKeyType="search"
            clearButtonMode="while-editing"
            selectionColor={PT.blue}
            accessibilityLabel="Search staff or asset name"
          />
        </Animated.View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.list, { paddingBottom: Math.max(insets.bottom, 12) + 16 }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}>
        {c.rows.map((row, i) => (
          <UserRow key={row.device.id} row={row} index={i} onPress={() => c.openDevice(row.device.id)} />
        ))}
        {c.rows.length === 0 && <Text style={styles.empty}>{c.emptyText}</Text>}
      </ScrollView>
    </View>
  );
}

function UserRow({ row, index, onPress }: { row: DeviceListRow; index: number; onPress: () => void }) {
  const { device, assignee } = row;
  const entrance = useEntrance({ y: 24, fade: true }, spring.gentle, START + 80 + index * STAGGER);
  const pill = DEVICE_STATUS_PILL[device.status];
  const name = assignee?.name ?? 'Unassigned';

  return (
    <Animated.View style={entrance} layout={rowLayout} exiting={FadeOut.duration(150)}>
      <PressRow label={`${name}, ${device.model}, ${device.id}, ${pill.label}`} onPress={onPress} style={styles.row}>
        <InitialsAvatar id={assignee?.id ?? null} initials={assignee?.initials ?? ''} />
        <View style={styles.rowMain}>
          <Text style={[styles.name, !assignee && styles.nameMuted]} numberOfLines={1}>
            {name}
          </Text>
          <View style={styles.tag}>
            <Text style={styles.tagText}>{device.id}</Text>
          </View>
        </View>
        <View style={styles.rowEnd}>
          <ChevronRight />
        </View>
      </PressRow>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PT.bg },
  top: { paddingHorizontal: 20 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  // "Add Laptop": 104x32 white pill, r 16, 13 Semi Bold blue, soft shadow (same as Admin "Add user").
  addBtn: {
    height: 32,
    borderRadius: 16,
    paddingHorizontal: 15,
    backgroundColor: PT.white,
    justifyContent: 'center',
    boxShadow: '0 2px 8px rgba(13, 26, 38, 0.06)',
  },
  addBtnPressed: { transform: [{ scale: 0.96 }] },
  addText: { fontFamily: Inter.semibold, fontSize: 13, color: PT.linkBlue },
  // Filter icon: 41x41 at the right edge, 7 after "Add Laptop" (Figma x 329, y 127).
  filterBtn: { width: 41, height: 41, borderRadius: 10 },
  filterIcon: { width: 41, height: 41, borderRadius: 10 },
  // Shown while a filter other than All is on.
  filterDot: {
    position: 'absolute',
    top: -3,
    right: -3,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: PT.navy,
    borderWidth: 2,
    borderColor: PT.bg,
  },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16, marginLeft: 4 },
  iconTile: {
    width: 56,
    height: 56,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: PT.tile,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Figma 2026-11-28: 20 Semi Bold, centred on the tile; the "15 laptops" subtitle was removed.
  title: { flex: 1, minWidth: 0, fontFamily: Inter.semibold, fontSize: 20, lineHeight: 26, color: PT.ink },
  search: {
    marginTop: 16,
    height: 48,
    borderRadius: 24,
    backgroundColor: PT.white,
    boxShadow: shadow.row,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 18,
    paddingRight: 12,
    gap: 10,
  },
  searchInput: { flex: 1, height: '100%', paddingVertical: 0, fontFamily: Inter.regular, fontSize: 14, color: PT.ink },
  scroll: { flex: 1 },
  list: { paddingHorizontal: 20, paddingTop: 7, gap: 8 },
  row: {
    height: 82,
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: PT.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 14,
    paddingRight: 14,
    gap: 12,
  },
  rowMain: { flex: 1, gap: 9 },
  name: { fontFamily: Inter.semibold, fontSize: 15, color: PT.ink },
  nameMuted: { color: PT.grey },
  tag: {
    alignSelf: 'flex-start',
    height: 18,
    borderRadius: 6,
    backgroundColor: PT.bg,
    paddingHorizontal: 3,
    justifyContent: 'center',
  },
  tagText: { fontFamily: Inter.semibold, fontSize: 12, color: PT.ink },
  rowEnd: { alignSelf: 'stretch', justifyContent: 'flex-end', paddingBottom: 21 },
  empty: { marginTop: 24, textAlign: 'center', fontFamily: Inter.regular, fontSize: 14, color: PT.grey },
});
