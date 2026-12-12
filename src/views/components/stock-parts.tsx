import { useEffect, type ReactNode } from 'react';
import {
  BackHandler,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ease, spring } from '@/constants/motion';
import { Inter, PT } from '@/constants/peritrack';
import type { StockGroup, StockLevel, TonerColour } from '@/models/stock';
import { GreenOverlay, useGreenPress } from '@/views/components/green-press';
import { BLUE_STOPS, VGradient } from '@/views/components/primitives';
import { ProductIcon } from '@/views/components/stock-icons';

/** Shared pieces of the Stock screen (06) and its sheets: Add stock (06a / 06b) and Use stock (06d). */

/** Toner colour dots (motion-spec §4.7). */
export const TONER_SWATCH: Record<TonerColour, string> = {
  Black: '#1F2933',
  Cyan: '#1FB6E0',
  Magenta: '#D6338A',
  Yellow: '#F2C230',
};

const PILL: Record<StockLevel, { bg: string; fg: string }> = {
  ok: { bg: PT.greenBg, fg: PT.green },
  low: { bg: PT.amberBg, fg: PT.amber },
  out: { bg: PT.dangerBg, fg: PT.danger },
};

export function stockPillText(level: StockLevel, quantity: number): string {
  if (level === 'out') return 'Out of stock';
  return level === 'low' ? `${quantity} left` : `${quantity} in stock`;
}

/** "8 in stock" / "2 left" / "Out of stock" pill. */
export function StockPill({ level, quantity }: { level: StockLevel; quantity: number }) {
  const pill = PILL[level];
  return (
    <View style={[styles.pill, { backgroundColor: pill.bg }]}>
      <Text style={[styles.pillText, { color: pill.fg }]}>{stockPillText(level, quantity)}</Text>
    </View>
  );
}

/**
 * 44px icon tile with the toner colour dot on its bottom-right corner.
 * `ring` is the colour around the dot: the card behind the tile (white rows, grey card in the sheet).
 */
export function StockTile({
  group,
  colour,
  bg = PT.tile,
  ring = PT.white,
}: {
  group: StockGroup;
  colour: TonerColour | null;
  bg?: string;
  ring?: string;
}) {
  return (
    <View style={[styles.tile, { backgroundColor: bg }]}>
      <ProductIcon group={group} />
      {colour && <View style={[styles.swatch, { backgroundColor: TONER_SWATCH[colour], borderColor: ring }]} />}
    </View>
  );
}

/**
 * Bottom sheet over the Stock screen (motion-spec §4.7), built like the Add-user sheet.
 * Open: springs up (GENTLE), scrim fades in over 250 ms. Close: slides down 300 ms ease-out.
 * The scrim and the Android back button close it.
 */
export function StockSheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const y = useSharedValue(height);
  const scrim = useSharedValue(0);

  useEffect(() => {
    if (open) {
      y.set(withSpring(0, spring.gentle));
      scrim.set(withTiming(1, { duration: 250 }));
    } else {
      y.set(withTiming(height, { duration: 300, easing: ease.out }));
      scrim.set(withTiming(0, { duration: 300, easing: ease.out }));
    }
  }, [open, height, y, scrim]);

  useEffect(() => {
    if (!open) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [open, onClose]);

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));
  const scrimStyle = useAnimatedStyle(() => ({ opacity: scrim.get() }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={open ? 'auto' : 'none'}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, scrimStyle]}>
        <Pressable style={StyleSheet.absoluteFill} accessibilityLabel="Close" onPress={onClose} />
      </Animated.View>

      <KeyboardAvoidingView behavior="padding" style={styles.kav} pointerEvents="box-none">
        <Animated.View
          style={[styles.sheet, { maxHeight: height - insets.top - 8 }, sheetStyle]}
          accessibilityViewIsModal>
          <View style={styles.handle} />
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 8) }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            bounces={false}>
            {children}
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}

/** Blue gradient button that turns green when tapped (green-press.tsx), with Cancel under it. */
export function SheetButtons({
  label,
  disabled,
  onPress,
  onCancel,
}: {
  label: string;
  disabled: boolean;
  onPress: () => void;
  onCancel: () => void;
}) {
  const green = useGreenPress();
  return (
    <>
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
        <Text style={styles.confirmText}>{label}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={onCancel} style={styles.cancel} hitSlop={6}>
        <Text style={sheetText.cancel}>Cancel</Text>
      </Pressable>
    </>
  );
}

/** Quantity stepper: − value + in a 36-tall grey field. */
export function Stepper({
  value,
  onDecrement,
  onIncrement,
  canDecrement,
  canIncrement = true,
}: {
  value: number;
  onDecrement: () => void;
  onIncrement: () => void;
  canDecrement: boolean;
  canIncrement?: boolean;
}) {
  return (
    <View style={[styles.stepper, sheetText.half]}>
      <StepButton glyph="−" label="Decrease quantity" disabled={!canDecrement} onPress={onDecrement} />
      <Text style={styles.stepValue} accessibilityLabel={`Quantity ${value}`}>
        {value}
      </Text>
      <StepButton glyph="+" label="Increase quantity" disabled={!canIncrement} onPress={onIncrement} />
    </View>
  );
}

function StepButton({
  glyph,
  label,
  onPress,
  disabled,
}: {
  glyph: string;
  label: string;
  onPress: () => void;
  disabled: boolean;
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

/** Text and field styles shared by the stock sheets (Figma 06a / 06b / 06d). */
export const sheetText = StyleSheet.create({
  title: { marginTop: 17, fontFamily: Inter.semibold, fontSize: 22, color: PT.ink },
  label: { marginTop: 12, marginBottom: 12, fontFamily: Inter.medium, fontSize: 12, color: PT.grey },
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
  pair: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  error: { marginTop: 12, fontFamily: Inter.medium, fontSize: 13, color: PT.danger },
  cancel: { fontFamily: Inter.medium, fontSize: 15, color: PT.grey },
});

const styles = StyleSheet.create({
  pill: { height: 24, borderRadius: 12, paddingHorizontal: 10, justifyContent: 'center' },
  pillText: { fontFamily: Inter.semibold, fontSize: 12 },

  tile: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Figma: dot 12 at (32, 32) of the tile, with a 2px ring in the card's colour.
  swatch: { position: 'absolute', left: 32, top: 32, width: 12, height: 12, borderRadius: 6, borderWidth: 2 },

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

  stepper: {
    height: 36,
    borderRadius: 14,
    backgroundColor: PT.bg,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  step: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: PT.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDisabled: { opacity: 0.4 },
  stepPressed: { transform: [{ scale: 0.9 }] },
  stepGlyph: { fontFamily: Inter.semibold, fontSize: 16, lineHeight: 19, color: PT.grey },
  stepPlus: { color: PT.gradBottom },
  stepValue: { flex: 1, textAlign: 'center', fontFamily: Inter.semibold, fontSize: 15, color: PT.ink },

  // 18 below the last field (Figma 06a; 06b and 06d have 26 and 13, 18 is used for all).
  confirm: {
    marginTop: 18,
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
});
