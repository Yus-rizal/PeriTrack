import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';

import { spring } from '@/constants/motion';
import { Inter, PT } from '@/constants/peritrack';
import type { useAddStockController } from '@/controllers/use-add-stock-controller';
import type { TonerColour } from '@/models/stock';
import { gentleLayout } from '@/views/components/date-field';
import { DeviceIcon } from '@/views/components/device-icon';
import { Dropdown } from '@/views/components/dropdown';
import { SegmentedToggle } from '@/views/components/segmented-toggle';
import { SheetButtons, sheetText, Stepper, StockSheet, TONER_SWATCH } from '@/views/components/stock-parts';

type Controller = ReturnType<typeof useAddStockController>;

const fieldsIn = FadeIn.duration(200);
const fieldsOut = FadeOut.duration(150);

/**
 * 06a / 06b · Add stock — bottom sheet over the Stock screen (motion-spec §4.7).
 * Toner ↔ Other product swaps the type-specific fields (fade out 150 / in 200 ms); the rest slide with GENTLE.
 */
export function AddStockSheet({ c }: { c: Controller }) {
  const toner = c.type === 'toner';

  return (
    <StockSheet open={c.open} onClose={c.closeSheet}>
      <Text style={sheetText.title} accessibilityRole="header">
        Add stock
      </Text>

      <Text style={[sheetText.label, styles.firstLabel]}>Product type</Text>
      <SegmentedToggle value={c.type} options={c.types} onChange={c.setType} />

      {toner ? (
        <Animated.View key="toner" entering={fieldsIn} exiting={fieldsOut} layout={gentleLayout}>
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
          <Field label="Toner model" value={c.model} onChangeText={c.setModel} placeholder="e.g. Canon C-EXV 49" />
          <Text style={sheetText.label}>Colour</Text>
          <View style={styles.colours} accessibilityRole="radiogroup">
            {c.colours.map((col) => (
              <ColourChip key={col} colour={col} selected={c.colour === col} onPress={() => c.setColour(col)} />
            ))}
          </View>
        </Animated.View>
      ) : (
        <Animated.View key="other" entering={fieldsIn} exiting={fieldsOut} layout={gentleLayout}>
          <Text style={sheetText.label}>Category</Text>
          <Dropdown
            label="Category"
            value={c.category}
            onChange={c.setCategory}
            placeholder="Select category"
            options={c.categories.map((cat) => ({ value: cat, label: cat }))}
            style={sheetText.dropdown}
          />
          <Field label="Product name" value={c.name} onChangeText={c.setName} placeholder="e.g. USB-C cable 1m" />
        </Animated.View>
      )}

      <Animated.View layout={gentleLayout}>
        <View style={sheetText.pair}>
          <Text style={[sheetText.label, sheetText.half]}>Quantity</Text>
          <Text style={[sheetText.label, sheetText.half]}>Alert when below</Text>
        </View>
        <View style={sheetText.pair}>
          <Stepper
            value={c.quantity}
            onDecrement={c.decrement}
            onIncrement={c.increment}
            canDecrement={c.quantity > 1}
          />
          <TextInput
            style={[sheetText.field, sheetText.half]}
            value={c.alertBelow}
            onChangeText={c.setAlertBelow}
            placeholder="0"
            placeholderTextColor={PT.grey}
            keyboardType="number-pad"
            accessibilityLabel="Alert when below"
            selectionColor={PT.blue}
          />
        </View>

        {c.error && <Text style={sheetText.error}>{c.error}</Text>}

        <SheetButtons label="Add to stock" disabled={!c.canSubmit} onPress={c.submit} onCancel={c.closeSheet} />
      </Animated.View>
    </StockSheet>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
}) {
  return (
    <>
      <Text style={sheetText.label}>{label}</Text>
      <TextInput
        style={sheetText.field}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={PT.grey}
        autoCorrect={false}
        accessibilityLabel={label}
        selectionColor={PT.blue}
      />
    </>
  );
}

/** Colour chip (06a): the dot pops 1 → 1.2 → 1 (BOUNCY) when the chip becomes selected. */
function ColourChip({ colour, selected, onPress }: { colour: TonerColour; selected: boolean; onPress: () => void }) {
  const pop = useSharedValue(1);

  useEffect(() => {
    if (selected) pop.set(withSequence(withSpring(1.2, spring.bouncy), withSpring(1, spring.bouncy)));
  }, [selected, pop]);

  const dotStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.get() }] }));

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={colour}
      onPress={onPress}
      style={[styles.colour, selected && styles.colourOn]}>
      <Animated.View style={[styles.dot, { backgroundColor: TONER_SWATCH[colour] }, dotStyle]} />
      <Text style={[styles.colourText, selected && styles.colourTextOn]} numberOfLines={1}>
        {colour}
      </Text>
    </Pressable>
  );
}

// Measurements from Figma 06a / 06b (updated 2026-12-08: no Location field); shared parts in stock-parts.tsx.
const styles = StyleSheet.create({
  firstLabel: { marginTop: 13 },
  colours: { flexDirection: 'row', gap: 6 },
  colour: {
    flex: 1,
    height: 32,
    borderRadius: 16,
    backgroundColor: PT.bg,
    borderWidth: 1.5,
    borderColor: 'transparent',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 9,
    paddingRight: 4,
    gap: 6,
  },
  colourOn: { backgroundColor: PT.blueSoft, borderColor: PT.gradBottom },
  dot: { width: 12, height: 12, borderRadius: 6 },
  colourText: { flexShrink: 1, fontFamily: Inter.medium, fontSize: 12, color: PT.ink },
  colourTextOn: { fontFamily: Inter.semibold, color: PT.gradBottom },
});
