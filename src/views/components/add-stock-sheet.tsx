import { useEffect } from 'react';
import {
  BackHandler,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ease, spring } from '@/constants/motion';
import { Inter, PT } from '@/constants/peritrack';
import type { useAddStockController } from '@/controllers/use-add-stock-controller';
import type { TonerColour } from '@/models/stock';
import { gentleLayout } from '@/views/components/date-field';
import { DeviceIcon } from '@/views/components/device-icon';
import { Dropdown } from '@/views/components/dropdown';
import { GreenOverlay, useGreenPress } from '@/views/components/green-press';
import { BLUE_STOPS, VGradient } from '@/views/components/primitives';
import { SegmentedToggle } from '@/views/components/segmented-toggle';

type Controller = ReturnType<typeof useAddStockController>;

/** Toner colour dots (motion-spec §4.7). */
export const TONER_SWATCH: Record<TonerColour, string> = {
  Black: '#1F2933',
  Cyan: '#1FB6E0',
  Magenta: '#D6338A',
  Yellow: '#F2C230',
};

const fieldsIn = FadeIn.duration(200);
const fieldsOut = FadeOut.duration(150);

/**
 * 06a / 06b · Add stock — bottom sheet over the Stock screen (motion-spec §4.7), built like the Add-user sheet.
 * Open: sheet springs up (GENTLE), scrim fades in over 250 ms. Close: slides down 300 ms ease-out.
 * Toner ↔ Other product swaps the type-specific fields (fade out 150 / in 200 ms); the rest slide with GENTLE.
 */
export function AddStockSheet({ c }: { c: Controller }) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const y = useSharedValue(height);
  const scrim = useSharedValue(0);

  useEffect(() => {
    if (c.open) {
      y.set(withSpring(0, spring.gentle));
      scrim.set(withTiming(1, { duration: 250 }));
    } else {
      y.set(withTiming(height, { duration: 300, easing: ease.out }));
      scrim.set(withTiming(0, { duration: 300, easing: ease.out }));
    }
  }, [c.open, height, y, scrim]);

  // Android back button closes the sheet instead of leaving the screen.
  useEffect(() => {
    if (!c.open) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      c.closeSheet();
      return true;
    });
    return () => sub.remove();
  }, [c]);

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));
  const scrimStyle = useAnimatedStyle(() => ({ opacity: scrim.get() }));
  const toner = c.type === 'toner';

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={c.open ? 'auto' : 'none'}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, scrimStyle]}>
        <Pressable style={StyleSheet.absoluteFill} accessibilityLabel="Close" onPress={c.closeSheet} />
      </Animated.View>

      <KeyboardAvoidingView behavior="padding" style={styles.kav} pointerEvents="box-none">
        <Animated.View style={[styles.sheet, { maxHeight: height - insets.top - 8 }, sheetStyle]} accessibilityViewIsModal>
          <View style={styles.handle} />
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 8) }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            bounces={false}>
            <Text style={styles.title} accessibilityRole="header">
              Add stock
            </Text>

            <Text style={[styles.label, styles.firstLabel]}>Product type</Text>
            <SegmentedToggle value={c.type} options={c.types} onChange={c.setType} />

            {toner ? (
              <Animated.View key="toner" entering={fieldsIn} exiting={fieldsOut} layout={gentleLayout}>
                <Text style={styles.label}>For printer</Text>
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
                  style={styles.dropdown}
                />
                <Field label="Toner model" value={c.model} onChangeText={c.setModel} placeholder="e.g. Canon C-EXV 49" />
                <Text style={styles.label}>Colour</Text>
                <View style={styles.colours} accessibilityRole="radiogroup">
                  {c.colours.map((col) => (
                    <ColourChip key={col} colour={col} selected={c.colour === col} onPress={() => c.setColour(col)} />
                  ))}
                </View>
              </Animated.View>
            ) : (
              <Animated.View key="other" entering={fieldsIn} exiting={fieldsOut} layout={gentleLayout}>
                <Text style={styles.label}>Category</Text>
                <Dropdown
                  label="Category"
                  value={c.category}
                  onChange={c.setCategory}
                  placeholder="Select category"
                  options={c.categories.map((cat) => ({ value: cat, label: cat }))}
                  style={styles.dropdown}
                />
                <Field label="Product name" value={c.name} onChangeText={c.setName} placeholder="e.g. USB-C cable 1m" />
              </Animated.View>
            )}

            <Animated.View layout={gentleLayout}>
              <View style={styles.pairLabels}>
                <Text style={[styles.label, styles.half]}>Quantity</Text>
                <Text style={[styles.label, styles.half]}>Alert when below</Text>
              </View>
              <View style={styles.pair}>
                <View style={[styles.stepper, styles.half]}>
                  <StepButton glyph="−" label="Decrease quantity" disabled={c.quantity <= 1} onPress={c.decrement} />
                  <Text style={styles.stepValue} accessibilityLabel={`Quantity ${c.quantity}`}>
                    {c.quantity}
                  </Text>
                  <StepButton glyph="+" label="Increase quantity" onPress={c.increment} />
                </View>
                <TextInput
                  style={[styles.field, styles.half]}
                  value={c.alertBelow}
                  onChangeText={c.setAlertBelow}
                  placeholder="0"
                  placeholderTextColor={PT.grey}
                  keyboardType="number-pad"
                  accessibilityLabel="Alert when below"
                  selectionColor={PT.blue}
                />
              </View>

              <Text style={styles.label}>Location</Text>
              <Dropdown
                label="Location"
                value={c.location}
                onChange={c.setLocation}
                placeholder="Select location"
                variant="sheet"
                options={c.locations.map((l) => ({ value: l, label: l }))}
                style={styles.dropdown}
              />

              {c.error && <Text style={styles.error}>{c.error}</Text>}

              <AddToStockButton disabled={!c.canSubmit} onPress={c.submit} />
              <Pressable accessibilityRole="button" onPress={c.closeSheet} style={styles.cancel} hitSlop={6}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
            </Animated.View>
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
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
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.field}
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

/** Blue gradient button that turns green when tapped (green-press.tsx). */
function AddToStockButton({ disabled, onPress }: { disabled: boolean; onPress: () => void }) {
  const green = useGreenPress();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      onPressIn={green.onPressIn}
      onPressOut={green.onPressOut}
      style={({ pressed }) => [styles.confirm, disabled && styles.disabled, pressed && styles.pressed]}>
      <VGradient stops={BLUE_STOPS} diagonal />
      <GreenOverlay style={green.style} />
      <Text style={styles.confirmText}>Add to stock</Text>
    </Pressable>
  );
}

function StepButton({
  glyph,
  label,
  onPress,
  disabled = false,
}: {
  glyph: string;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [styles.step, disabled && styles.stepDisabled, pressed && styles.stepPressed]}>
      <Text style={[styles.stepGlyph, glyph === '+' && styles.stepPlus]}>{glyph}</Text>
    </Pressable>
  );
}

// Measurements from Figma 06a / 06b (2026-12-07); same compact sheet as 05a.
const styles = StyleSheet.create({
  scrim: { backgroundColor: 'rgba(14, 27, 38, 0.45)' },
  kav: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: PT.white,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderCurve: 'continuous',
    paddingTop: 10,
  },
  scroll: { flexGrow: 0, paddingHorizontal: 24 },
  handle: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: PT.handle },
  title: { marginTop: 17, fontFamily: Inter.semibold, fontSize: 22, color: PT.ink },
  label: { marginTop: 12, marginBottom: 12, fontFamily: Inter.medium, fontSize: 12, color: PT.grey },
  firstLabel: { marginTop: 13 },
  field: {
    height: 36,
    borderRadius: 14,
    backgroundColor: PT.bg,
    paddingHorizontal: 14,
    paddingVertical: 0,
    fontFamily: Inter.regular,
    fontSize: 15,
    color: PT.ink,
  },
  dropdown: { height: 36, backgroundColor: PT.bg },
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
  pairLabels: { flexDirection: 'row', gap: 12 },
  pair: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  stepper: {
    height: 36,
    borderRadius: 14,
    backgroundColor: PT.bg,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  step: { width: 28, height: 28, borderRadius: 14, backgroundColor: PT.white, alignItems: 'center', justifyContent: 'center' },
  stepDisabled: { opacity: 0.4 },
  stepPressed: { transform: [{ scale: 0.9 }] },
  stepGlyph: { fontFamily: Inter.semibold, fontSize: 16, lineHeight: 19, color: PT.grey },
  stepPlus: { color: PT.gradBottom },
  stepValue: { flex: 1, textAlign: 'center', fontFamily: Inter.semibold, fontSize: 15, color: PT.ink },
  error: { marginTop: 12, fontFamily: Inter.medium, fontSize: 13, color: PT.danger },
  confirm: {
    marginTop: 17,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmText: { fontFamily: Inter.semibold, fontSize: 16, color: PT.white },
  disabled: { opacity: 0.5 },
  pressed: { transform: [{ scale: 0.98 }] },
  cancel: { height: 44, alignItems: 'center', justifyContent: 'center' },
  cancelText: { fontFamily: Inter.medium, fontSize: 15, color: PT.grey },
});
