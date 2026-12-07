import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
  type AnimatedStyle,
} from 'react-native-reanimated';
import type { ViewStyle } from 'react-native';

import { VGradient } from '@/views/components/primitives';

/** Green of the "confirm" state: `#3DD68C` → `#22A55B` (the app's online / matched greens). */
export const GREEN_STOPS: [number, string][] = [
  [0, '#3DD68C'],
  [1, '#22A55B'],
];

const IN_MS = 120;
const HOLD_MS = 350;
const OUT_MS = 250;

/**
 * Turns a blue gradient button green when tapped: fades in over 120 ms on press, stays green 350 ms after
 * release so a quick tap is still visible, then fades back over 250 ms. While `hold` is true (e.g. saving)
 * it stays green.
 */
export function useGreenPress(hold = false) {
  const g = useSharedValue(0);

  useEffect(() => {
    if (hold) g.set(withTiming(1, { duration: IN_MS }));
    else g.set(withDelay(HOLD_MS, withTiming(0, { duration: OUT_MS })));
  }, [hold, g]);

  const style = useAnimatedStyle(() => ({ opacity: g.get() }));

  return {
    style,
    onPressIn: () => g.set(withTiming(1, { duration: IN_MS })),
    onPressOut: () => {
      if (!hold) g.set(withDelay(HOLD_MS, withTiming(0, { duration: OUT_MS })));
    },
  };
}

/** The green layer; place it right after the button's blue `VGradient`. */
export function GreenOverlay({ style }: { style: AnimatedStyle<ViewStyle> }) {
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
      <VGradient stops={GREEN_STOPS} diagonal />
    </Animated.View>
  );
}
