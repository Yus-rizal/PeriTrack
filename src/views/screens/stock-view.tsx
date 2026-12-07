import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import Animated, { FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spring } from '@/constants/motion';
import { Inter, PT, shadow } from '@/constants/peritrack';
import { useAddStockController } from '@/controllers/use-add-stock-controller';
import { useStockController, type StockFilter, type StockRow } from '@/controllers/use-stock-controller';
import { useEntrance } from '@/hooks/use-entrance';
import type { StockLevel } from '@/models/stock';
import { AddStockSheet, TONER_SWATCH } from '@/views/components/add-stock-sheet';
import { BottomNav } from '@/views/components/bottom-nav';
import { gentleLayout } from '@/views/components/date-field';
import { SearchIcon } from '@/views/components/line-icons';
import { PlusIcon, ProductIcon } from '@/views/components/stock-icons';
import { SuccessToast } from '@/views/components/toast';

/** Entrance starts 0.15s after mount; groups 40 ms apart (motion-spec §4.7). */
const START = 150;
const STAGGER = 40;
const MAX_WIDTH = 430;

const PILL: Record<StockLevel, { bg: string; fg: string }> = {
  ok: { bg: PT.greenBg, fg: PT.green },
  low: { bg: PT.amberBg, fg: PT.amber },
  out: { bg: PT.dangerBg, fg: PT.danger },
};

function pillText(r: StockRow): string {
  if (r.level === 'out') return 'Out of stock';
  return r.level === 'low' ? `${r.quantity} left` : `${r.quantity} in stock`;
}

/**
 * VIEW · 06 Stock (Figma "06 · Stock"), with the Add stock sheet (06a / 06b) and its toast.
 * Layout and motion only; data and actions come from the controllers.
 */
export default function StockView() {
  const c = useStockController();
  const add = useAddStockController();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const pageWidth = Math.min(width, MAX_WIDTH);

  const headerIn = useEntrance({ y: 12, fade: true }, spring.gentle, START);
  const tilesIn = useEntrance({ y: 12, fade: true }, spring.gentle, START + STAGGER);
  const searchIn = useEntrance({ y: 12, fade: true }, spring.gentle, START + STAGGER * 2);
  const chipsIn = useEntrance({ y: 12, fade: true }, spring.gentle, START + STAGGER * 3);
  const panelIn = useEntrance({ y: 40, fade: true }, spring.gentle, START + STAGGER * 3);

  // Running row number across sections, for the entrance stagger.
  const firstRow = c.sections.map((_, i) => c.sections.slice(0, i).reduce((n, s) => n + s.rows.length, 0));

  return (
    <View style={styles.screen}>
      <StatusBar style={add.open ? 'light' : 'dark'} />

      <View style={[styles.top, { paddingTop: insets.top + 8, width: pageWidth }]}>
        <Animated.View style={[styles.headerRow, headerIn]}>
          <View style={styles.headerText}>
            <Text style={styles.eyebrow}>Inventory</Text>
            <Text style={styles.title} accessibilityRole="header">
              Stock
            </Text>
            <Text style={styles.subtitle}>Toner for printers and other supplies.</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={add.openSheet}
            style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}>
            <PlusIcon />
            <Text style={styles.addText}>Add stock</Text>
          </Pressable>
        </Animated.View>

        <Animated.View style={[styles.tiles, tilesIn]}>
          <Stat value={c.summary.inStock} label="Items in stock" color={PT.ink} />
          <Stat value={c.summary.low} label="Low stock" color={PT.amber} />
          <Stat value={c.summary.out} label="Out of stock" color={PT.danger} />
        </Animated.View>

        <Animated.View style={[styles.search, searchIn]}>
          <SearchIcon />
          <TextInput
            style={styles.searchInput}
            value={c.query}
            onChangeText={c.setQuery}
            placeholder="Search toner, printer or product"
            placeholderTextColor={PT.grey}
            returnKeyType="search"
            autoCorrect={false}
            clearButtonMode="while-editing"
            accessibilityLabel="Search toner, printer or product"
            selectionColor={PT.blue}
          />
        </Animated.View>

        <Animated.View style={[styles.chips, chipsIn]} accessibilityRole="tablist">
          {c.filters.map((f) => (
            <FilterChip key={f.value} label={f.label} value={f.value} selected={c.filter === f.value} onPress={c.setFilter} />
          ))}
        </Animated.View>
      </View>

      <Animated.View style={[styles.panel, { width: pageWidth - 10 }, panelIn]}>
        <ScrollView contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {c.sections.length === 0 && <Text style={styles.empty}>{c.emptyText}</Text>}
          {c.sections.map((s, si) => (
            <Animated.View key={s.key} layout={gentleLayout} exiting={FadeOut.duration(150)}>
              <View style={styles.sectionHead}>
                <Text style={styles.sectionTitle} accessibilityRole="header">
                  {s.title}
                </Text>
                <Text style={styles.sectionCount}>
                  {s.rows.length} {s.rows.length === 1 ? 'item' : 'items'}
                </Text>
              </View>
              {s.rows.map((r, ri) => (
                <StockRowView key={r.id} row={r} index={firstRow[si] + ri} />
              ))}
            </Animated.View>
          ))}
        </ScrollView>
      </Animated.View>

      <BottomNav active="stock" onHome={c.openHome} onScan={c.openScan} fabDelay={START} />

      <AddStockSheet c={add} />
      <SuccessToast message={add.toast} />
    </View>
  );
}

function Stat({ value, label, color }: { value: number; label: string; color: string }) {
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

function FilterChip({
  label,
  value,
  selected,
  onPress,
}: {
  label: string;
  value: StockFilter;
  selected: boolean;
  onPress: (v: StockFilter) => void;
}) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      onPress={() => onPress(value)}
      style={[styles.chip, selected && styles.chipOn]}>
      <Text style={[styles.chipText, selected && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

function StockRowView({ row, index }: { row: StockRow; index: number }) {
  // Rows "fall into place" like the device grid (motion-spec §4.2).
  const entrance = useEntrance({ y: 60 + index * 12, fade: true }, spring.gentle, START + 120 + index * STAGGER);
  const pill = PILL[row.level];
  const text = pillText(row);

  // Outer view: filter/search re-layout and removal. Inner view: the one-time entrance.
  return (
    <Animated.View layout={gentleLayout} exiting={FadeOut.duration(150)}>
      <Animated.View
        style={[styles.row, entrance]}
        accessible
        accessibilityLabel={`${row.title}, ${row.detail}, ${text}`}>
        <View style={styles.tile}>
          <ProductIcon type={row.type} name={row.title} />
        </View>
        {row.colour && <View style={[styles.swatch, { backgroundColor: TONER_SWATCH[row.colour] }]} />}
        <View style={styles.rowText}>
          <Text style={styles.rowTitle} numberOfLines={1}>
            {row.title}
          </Text>
          <Text style={styles.rowDetail} numberOfLines={1}>
            {row.detail}
          </Text>
        </View>
        <View style={[styles.pill, { backgroundColor: pill.bg }]}>
          <Text style={[styles.pillText, { color: pill.fg }]}>{text}</Text>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

// Measurements from Figma 06 · Stock (2026-12-07).
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PT.bg, alignItems: 'center' },
  top: { paddingHorizontal: 20 },

  headerRow: { flexDirection: 'row', alignItems: 'flex-start', paddingLeft: 5 },
  headerText: { flex: 1 },
  eyebrow: { fontFamily: Inter.regular, fontSize: 13, lineHeight: 16, color: PT.navIcon },
  title: { fontFamily: Inter.semibold, fontSize: 28, lineHeight: 34, letterSpacing: -0.56, color: PT.ink },
  subtitle: { marginTop: 2, fontFamily: Inter.regular, fontSize: 11, lineHeight: 14, color: PT.navIcon },
  addBtn: {
    marginTop: 20,
    height: 32,
    paddingLeft: 13,
    paddingRight: 14,
    borderRadius: 16,
    backgroundColor: PT.white,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    boxShadow: shadow.row,
  },
  addText: { fontFamily: Inter.semibold, fontSize: 13, color: PT.gradBottom },
  pressed: { opacity: 0.8, transform: [{ scale: 0.97 }] },

  tiles: { marginTop: 13, flexDirection: 'row', gap: 10 },
  stat: {
    flex: 1,
    height: 70,
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: PT.white,
    paddingHorizontal: 14,
    paddingTop: 12,
    boxShadow: shadow.input,
  },
  statValue: { fontFamily: Inter.semibold, fontSize: 22, lineHeight: 27 },
  statLabel: { marginTop: 3, fontFamily: Inter.medium, fontSize: 11, lineHeight: 14, color: PT.grey },

  search: {
    marginTop: 14,
    height: 44,
    borderRadius: 22,
    backgroundColor: PT.white,
    boxShadow: shadow.input,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    paddingRight: 12,
    gap: 10,
  },
  searchInput: { flex: 1, height: '100%', paddingVertical: 0, fontFamily: Inter.regular, fontSize: 14, color: PT.ink },

  chips: { marginTop: 12, flexDirection: 'row', gap: 8 },
  chip: { height: 32, borderRadius: 16, paddingHorizontal: 14, backgroundColor: PT.white, justifyContent: 'center' },
  chipOn: { backgroundColor: PT.navy },
  chipText: { fontFamily: Inter.medium, fontSize: 13, color: PT.navIcon },
  chipTextOn: { fontFamily: Inter.semibold, color: PT.white },

  panel: {
    flex: 1,
    marginTop: 16,
    backgroundColor: PT.tile,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  list: { paddingHorizontal: 15, paddingTop: 16, paddingBottom: 130 },
  empty: { marginTop: 24, textAlign: 'center', fontFamily: Inter.medium, fontSize: 14, color: PT.grey },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4, marginBottom: 10 },
  sectionTitle: { fontFamily: Inter.semibold, fontSize: 13, color: PT.navIcon },
  sectionCount: { fontFamily: Inter.regular, fontSize: 12, color: PT.grey },

  row: {
    height: 64,
    marginBottom: 8,
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: PT.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 10,
    paddingRight: 14,
    gap: 12,
  },
  tile: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: PT.tile,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Toner colour dot on the tile's bottom-right corner (Figma (42,42) of the row).
  swatch: {
    position: 'absolute',
    left: 42,
    top: 42,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: PT.white,
  },
  rowText: { flex: 1, minWidth: 0 },
  rowTitle: { fontFamily: Inter.semibold, fontSize: 15, lineHeight: 18, color: PT.ink },
  rowDetail: { marginTop: 3, fontFamily: Inter.regular, fontSize: 12, lineHeight: 15, color: PT.grey },
  pill: { height: 24, borderRadius: 12, paddingHorizontal: 10, justifyContent: 'center' },
  pillText: { fontFamily: Inter.semibold, fontSize: 12 },
});
