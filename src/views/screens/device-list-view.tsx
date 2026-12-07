import RNMaskedView from '@react-native-masked-view/masked-view';
import { BlurTargetView, BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useRef, type ComponentRef, type ComponentType, type ReactElement, type RefObject } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ViewProps } from 'react-native';
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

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

// masked-view 0.3.2 ships class-style typings that don't match React 19's JSX types; same component, typed props.
const MaskedView = RNMaskedView as unknown as ComponentType<ViewProps & { maskElement: ReactElement }>;
type BlurTarget = RefObject<ComponentRef<typeof View> | null>;

const START = 100;
const STAGGER = 40;

const rowLayout = LinearTransition.springify().mass(1).stiffness(100).damping(15);

/** VIEW · 01b Device users list — who holds each device of one type (motion-spec §4.2b). */
export default function DeviceListView() {
  const c = useDeviceListController();
  const insets = useSafeAreaInsets();

  const blurTarget: BlurTarget = useRef<ComponentRef<typeof View>>(null);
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
      </View>

      {/* Figma 01b (2026-12-06): the list panel stays still; the search bar and rows scroll inside it. */}
      <View style={styles.panel}>
        {/* Android blurs only what's inside a BlurTargetView (expo-blur, SDK 58). */}
        <BlurTargetView ref={blurTarget} style={styles.scroll}>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(insets.bottom, 12) + 16 }]}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            showsVerticalScrollIndicator={false}>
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
            {c.rows.map((row, i) => (
              <UserRow key={row.device.id} row={row} index={i} onPress={() => c.openDevice(row.device.id)} />
            ))}
            {c.rows.length === 0 && <Text style={styles.empty}>{c.emptyText}</Text>}
          </ScrollView>
        </BlurTargetView>
        {/* Rendered after the list so the blur keeps updating as the rows scroll (expo-blur known issue). */}
        <BottomBlur target={blurTarget} />
      </View>
    </View>
  );
}

/**
 * Figma 01b user-list: progressive layer blur, 0 at 83.5% of the list's height rising to 10px at the bottom.
 * expo-blur only blurs evenly, so a gradient mask fades the blur in from clear to full strength.
 */
function BottomBlur({ target }: { target: BlurTarget }) {
  return (
    <MaskedView
      pointerEvents="none"
      style={styles.bottomBlur}
      maskElement={
        <Svg style={StyleSheet.absoluteFill} preserveAspectRatio="none" viewBox="0 0 1 1">
          <Defs>
            <LinearGradient id="bottomBlurMask" x1="0" y1="0" x2="0" y2="1">
              <Stop offset={0} stopColor="#000" stopOpacity={0} />
              <Stop offset={1} stopColor="#000" stopOpacity={1} />
            </LinearGradient>
          </Defs>
          <Rect width={1} height={1} fill="url(#bottomBlurMask)" />
        </Svg>
      }>
      <BlurView
        intensity={30}
        tint="light"
        blurTarget={target}
        blurMethod="dimezisBlurViewSdk31Plus"
        style={StyleSheet.absoluteFill}
      />
    </MaskedView>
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
        <InitialsAvatar id={assignee?.id ?? null} initials={assignee?.initials ?? ''} size={40} />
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
  // Search: 350×48, top corners 30, bottom 24 (Figma 01b search-bar), 16 below the panel's top.
  search: {
    height: 48,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    backgroundColor: PT.white,
    boxShadow: shadow.row,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 18,
    paddingRight: 12,
    gap: 10,
  },
  searchInput: { flex: 1, height: '100%', paddingVertical: 0, fontFamily: Inter.regular, fontSize: 14, color: PT.ink },
  // Figma 01b list-bg: a fixed #E8EDF2 panel 6 below the icon tile (y 182, Figma 2026-12-06), 380 wide (5 from each screen
  // edge), top corners 30, down to the bottom of the screen. It doesn't move; it clips the search bar and
  // rows as they scroll up under its rounded top.
  panel: {
    flex: 1,
    marginTop: 6,
    marginHorizontal: 5,
    backgroundColor: PT.tile,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  scroll: { flex: 1 },
  // Figma blur runs from 83.5% of user-list (y 164–844) to its bottom: the last 113px of the screen.
  // Touches pass through to the rows.
  bottomBlur: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 113 },
  // Search bar 16 inside the panel (y 198), then compact 350×50 rows, 11 apart and 11 below the search bar.
  // Every row uses the row/1 (Lisa) offsets so names, tags and chevrons line up down the list.
  scrollContent: { paddingTop: 16, paddingHorizontal: 15, gap: 11 },
  row: {
    height: 50,
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: PT.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 6,
    paddingRight: 10,
    gap: 17,
  },
  // Name at y 5, asset-tag chip 3 below it (y 26).
  rowMain: { flex: 1, alignSelf: 'stretch', paddingTop: 5, gap: 3 },
  name: { fontFamily: Inter.semibold, fontSize: 15, lineHeight: 18, color: PT.ink },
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
  // Chevron 16×16 level with the chip: y 26, so 8 from the row's bottom.
  rowEnd: { alignSelf: 'stretch', justifyContent: 'flex-end', paddingBottom: 8 },
  empty: { marginTop: 24, textAlign: 'center', fontFamily: Inter.regular, fontSize: 14, color: PT.grey },
});
