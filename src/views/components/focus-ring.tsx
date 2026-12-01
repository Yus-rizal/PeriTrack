import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { PT } from '@/constants/peritrack';

/**
 * 03c focused-field ring: 1.5px blue border + 4px blue glow at 18%, faded in/out with
 * `withTiming` 200 ms (motion-spec §4.4c). Place it as the last child of a field with `radius` matching.
 */
export function FocusRing({ active, radius = 14 }: { active: boolean; radius?: number }) {
  const o = useSharedValue(active ? 1 : 0);
  useEffect(() => {
    o.set(withTiming(active ? 1 : 0, { duration: 200 }));
  }, [active, o]);
  const style = useAnimatedStyle(() => ({ opacity: o.get() }));
  return <Animated.View pointerEvents="none" style={[styles.ring, { borderRadius: radius }, style]} />;
}

const styles = StyleSheet.create({
  ring: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderCurve: 'continuous',
    borderWidth: 1.5,
    borderColor: PT.gradBottom,
    boxShadow: '0 0 0 4px rgba(47, 111, 214, 0.18)',
  },
});
