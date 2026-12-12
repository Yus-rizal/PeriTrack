import { StyleSheet, Text, View } from 'react-native';

import { Inter, PT } from '@/constants/peritrack';
import type { useTakeStockController } from '@/controllers/use-take-stock-controller';
import { DeviceIcon } from '@/views/components/device-icon';
import { Dropdown } from '@/views/components/dropdown';
import {
  SheetButtons,
  sheetText,
  Stepper,
  StockPill,
  StockSheet,
  StockTile,
  stockPillText,
} from '@/views/components/stock-parts';

type Controller = ReturnType<typeof useTakeStockController>;

/**
 * 06d · Use stock — bottom sheet opened by tapping a row on the Stock screen (same sheet motion as Add stock).
 * Item card, Quantity stepper (1 … in stock) with "Left after", and for toner the printer it goes in.
 */
export function TakeStockSheet({ c }: { c: Controller }) {
  const item = c.item;

  return (
    <StockSheet open={c.open} onClose={c.closeSheet}>
      <Text style={sheetText.title} accessibilityRole="header">
        Use stock
      </Text>

      {item && (
        <View
          style={styles.card}
          accessible
          accessibilityLabel={`${item.title}, ${item.detail}, ${stockPillText(item.level, item.quantity)}`}>
          <StockTile group={item.group} colour={item.colour} bg={PT.white} ring={PT.bg} />
          <View style={styles.cardText}>
            <Text style={styles.name} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.detail} numberOfLines={1}>
              {item.detail}
            </Text>
          </View>
          <StockPill level={item.level} quantity={item.quantity} />
        </View>
      )}

      <View style={sheetText.pair}>
        <Text style={[sheetText.label, sheetText.half]}>Quantity</Text>
        <Text style={[sheetText.label, sheetText.half]}>Left after</Text>
      </View>
      <View style={sheetText.pair}>
        <Stepper
          value={c.quantity}
          onDecrement={c.decrement}
          onIncrement={c.increment}
          canDecrement={c.canDecrement}
          canIncrement={c.canIncrement}
        />
        <View
          style={[sheetText.field, sheetText.half, styles.readOnly]}
          accessible
          accessibilityLabel={`Left after: ${c.leftAfter}`}>
          <Text style={styles.leftAfter}>{c.leftAfter}</Text>
        </View>
      </View>

      {c.outOfStock && <Text style={sheetText.error}>Out of stock. Add stock before taking any.</Text>}

      {c.toner && (
        <>
          <Text style={sheetText.label}>For printer</Text>
          <Dropdown
            label="For printer"
            value={c.printerId}
            onChange={c.setPrinterId}
            placeholder="Select printer"
            leading={<DeviceIcon kind="printer" size={18} />}
            options={c.printers.map((p) => ({
              value: p.id,
              label: `${p.model} · ${p.id}`,
              leading: <DeviceIcon kind="printer" size={20} />,
            }))}
            style={sheetText.dropdown}
          />
        </>
      )}

      {c.error && <Text style={sheetText.error}>{c.error}</Text>}

      <SheetButtons label="Take from stock" disabled={!c.canSubmit} onPress={c.submit} onCancel={c.closeSheet} />
    </StockSheet>
  );
}

// Measurements from Figma 06d · Stock (Use stock), 2026-12-08.
const styles = StyleSheet.create({
  // 342×64, r 20, #F4F6F8, 13 below the title; tile white with the dot ringed in the card colour.
  card: {
    marginTop: 13,
    height: 64,
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: PT.bg,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 10,
    paddingRight: 14,
    gap: 12,
  },
  cardText: { flex: 1, minWidth: 0 },
  name: { fontFamily: Inter.semibold, fontSize: 15, lineHeight: 18, color: PT.ink },
  detail: { marginTop: 3, fontFamily: Inter.regular, fontSize: 12, lineHeight: 15, color: PT.grey },
  readOnly: { justifyContent: 'center' },
  leftAfter: { fontFamily: Inter.regular, fontSize: 15, color: PT.grey },
});
