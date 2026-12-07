import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { DeviceIcon, type DeviceKind } from '@/views/components/device-icon';
import { spring } from '@/constants/motion';
import { Inter, PT } from '@/constants/peritrack';

const TILE = 56;
const BAR_GREEN = '#3DD68C';
const BAR_AMBER = '#F5B14C';

type Props = {
  kind: DeviceKind;
  name: string;
  /** Devices of this type in use (green part of the bar). */
  inUse: number;
  /** Spare + in repair (amber part of the bar). */
  other: number;
  onPress: () => void;
  style?: ViewStyle;
};

/**
 * Device card, Figma 01c · Staff & Devices (Dashboard): 149×88, icon tile on the left,
 * name and an in-use / spare bar on the right.
 * States as before (docs/motion-spec.md §4.2): `h` = hover (web), `p` = press; pressed wins.
 */
export function DeviceCard({ kind, name, inUse, other, onPress, style }: Props) {
  const h = useSharedValue(0);
  const p = useSharedValue(0);

  const cardStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(p.get(), [0, 1], [PT.white, PT.navy]),
  }));

  const borderStyle = useAnimatedStyle(() => ({
    opacity: h.get() * (1 - p.get()),
  }));

  // Tile stays centred: 56 → 62 (hover) / 50 (pressed).
  const tileStyle = useAnimatedStyle(() => {
    const hv = h.get() * (1 - p.get());
    return {
      transform: [{ scale: 1 + hv * (62 / TILE - 1) + p.get() * (50 / TILE - 1) }],
    };
  });

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${-12 * h.get() * (1 - p.get())}deg` }],
  }));

  const nameStyle = useAnimatedStyle(() => ({
    color: interpolateColor(p.get(), [0, 1], [PT.ink, PT.white]),
  }));

  const total = inUse + other;
  const label = other > 0 ? `${name}, ${inUse} in use, ${other} spare or in repair` : `${name}, ${inUse} in use`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onHoverIn={() => h.set(withSpring(1, spring.bouncy))}
      onHoverOut={() => h.set(withSpring(0, spring.gentle))}
      onPressIn={() => p.set(withSpring(1, spring.quick))}
      onPressOut={() => p.set(withSpring(0, spring.gentle))}
      onPress={onPress}
      style={style}>
      <Animated.View style={[styles.card, cardStyle]}>
        <Animated.View style={[styles.tile, tileStyle]} />
        <Animated.View style={[styles.icon, iconStyle]}>
          <DeviceIcon kind={kind} />
        </Animated.View>

        <Animated.Text style={[styles.name, nameStyle]} numberOfLines={1}>
          {name}
        </Animated.Text>

        <View style={styles.bar}>
          {total > 0 && <View style={[styles.green, { flex: inUse }]} />}
          {other > 0 && <View style={[styles.amber, { flex: other }]} />}
        </View>

        <Animated.View pointerEvents="none" style={[styles.border, borderStyle]} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 88,
    borderRadius: 22,
    borderCurve: 'continuous',
  },
  border: {
    ...StyleSheet.absoluteFill,
    borderRadius: 22,
    borderCurve: 'continuous',
    borderWidth: 1.5,
    borderColor: PT.blue,
  },
  tile: {
    position: 'absolute',
    left: 10,
    top: 16,
    width: TILE,
    height: TILE,
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: PT.tile,
  },
  icon: { position: 'absolute', left: 18, top: 24, width: 40, height: 40 },
  name: {
    position: 'absolute',
    left: 74,
    right: 12,
    top: 18,
    fontFamily: Inter.semibold,
    fontSize: 15,
    lineHeight: 18,
  },
  bar: {
    position: 'absolute',
    left: 74,
    right: 16,
    top: 58,
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    flexDirection: 'row',
    backgroundColor: PT.tile,
  },
  green: { backgroundColor: BAR_GREEN },
  amber: { backgroundColor: BAR_AMBER },
});
