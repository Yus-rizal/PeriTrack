import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { spring } from '@/constants/motion';
import { Inter, PT } from '@/constants/peritrack';
import { DeviceIcon, type DeviceKind } from '@/views/components/device-icon';

export const TILE = 56;
const ICON = 40;
/** Figma draws the laptop at 52 rather than 40, flush with the tile's top edge. */
const LAPTOP_ICON = 52;

type Props = {
  kind: DeviceKind;
  name: string;
  /** Read by screen readers only; the tile shows just the icon and name. */
  inUse: number;
  /** Spare + in repair. */
  other: number;
  onPress: () => void;
};

/**
 * Device tile, Figma 01c · Staff (Dashboard) / Admin (Dashboard): 56×56 grey tile, icon with the name under it.
 * States (docs/motion-spec.md §4.2): `h` = hover (web), `p` = press; pressed wins.
 */
export function DeviceTile({ kind, name, inUse, other, onPress }: Props) {
  const h = useSharedValue(0);
  const p = useSharedValue(0);

  // 56 → 62 (hover) / 50 (pressed).
  const tileStyle = useAnimatedStyle(() => {
    const hv = h.get() * (1 - p.get());
    return { transform: [{ scale: 1 + hv * (62 / TILE - 1) + p.get() * (50 / TILE - 1) }] };
  });
  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${-12 * h.get() * (1 - p.get())}deg` }],
  }));

  const label = other > 0 ? `${name}, ${inUse} in use, ${other} spare or in repair` : `${name}, ${inUse} in use`;
  const laptop = kind === 'laptop';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onHoverIn={() => h.set(withSpring(1, spring.bouncy))}
      onHoverOut={() => h.set(withSpring(0, spring.gentle))}
      onPressIn={() => p.set(withSpring(1, spring.quick))}
      onPressOut={() => p.set(withSpring(0, spring.gentle))}
      onPress={onPress}>
      <Animated.View style={[styles.tile, tileStyle]}>
        <Animated.View style={[styles.icon, laptop && styles.laptop, iconStyle]}>
          <DeviceIcon kind={kind} size={laptop ? LAPTOP_ICON : ICON} />
        </Animated.View>
        <Text style={styles.name} numberOfLines={1} maxFontSizeMultiplier={1.2}>
          {name}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: TILE,
    height: TILE,
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: PT.tile,
  },
  icon: { position: 'absolute', left: (TILE - ICON) / 2, top: 1 },
  laptop: { left: (TILE - LAPTOP_ICON) / 2, top: 0 },
  name: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 40,
    textAlign: 'center',
    fontFamily: Inter.semibold,
    fontSize: 8,
    lineHeight: 10,
    color: PT.ink,
  },
});
