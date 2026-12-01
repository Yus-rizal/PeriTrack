import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { DeviceIcon, type DeviceKind } from '@/views/components/device-icon';
import { spring } from '@/constants/motion';
import { Inter, PT } from '@/constants/peritrack';

const TILE = 56;

type Props = {
  kind: DeviceKind;
  name: string;
  /** Small grey line under the name. The 01 / 05 Figma frames (2026-11-28) leave it empty, so it's optional. */
  meta?: string;
  onPress: () => void;
  style?: ViewStyle;
};

/**
 * Device card — Default / Hover (web pointer) / Pressed (docs/motion-spec.md §4.2).
 * `h` = hover progress (BOUNCY in, GENTLE out), `p` = press progress (QUICK in, GENTLE out).
 * Pressed wins over hover wherever the two disagree.
 */
export function DeviceCard({ kind, name, meta, onPress, style }: Props) {
  const h = useSharedValue(0);
  const p = useSharedValue(0);

  const cardStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(p.get(), [0, 1], [PT.white, PT.navy]),
  }));

  // 1.5px blue border on hover only; none while pressed.
  const borderStyle = useAnimatedStyle(() => ({
    opacity: h.get() * (1 - p.get()),
  }));

  // Tile is centred at (42,42) in every state: 56 → 62 (hover) / 50 (pressed); radius scales with it.
  const tileStyle = useAnimatedStyle(() => {
    const hv = h.get() * (1 - p.get());
    return {
      transform: [{ scale: 1 + hv * (62 / TILE - 1) + p.get() * (50 / TILE - 1) }],
    };
  });

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${-12 * h.get() * (1 - p.get())}deg` }],
  }));

  const goStyle = useAnimatedStyle(() => {
    const hover = interpolateColor(h.get(), [0, 1], [PT.soft, PT.blue]);
    return { backgroundColor: interpolateColor(p.get(), [0, 1], [hover, PT.navyPressedGo]) };
  });

  // Chevron x: 138 → 141 (hover) / 142 (pressed); ink → white.
  const chevronMove = useAnimatedStyle(() => ({
    transform: [{ translateX: 3 * h.get() * (1 - p.get()) + 4 * p.get() }],
  }));
  const chevronWhite = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.max(h.get(), p.get())),
  }));

  const nameStyle = useAnimatedStyle(() => ({
    color: interpolateColor(p.get(), [0, 1], [PT.ink, PT.white]),
  }));
  const metaStyle = useAnimatedStyle(() => ({
    color: interpolateColor(p.get(), [0, 1], [PT.grey, PT.greyOnNavy]),
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={meta ? `${name}, ${meta}` : name}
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

        <Animated.View style={[styles.go, goStyle]}>
          <Animated.View style={[styles.chevron, chevronMove]}>
            <Chevron color={PT.ink} />
            <Animated.View style={[StyleSheet.absoluteFill, chevronWhite]}>
              <Chevron color={PT.white} />
            </Animated.View>
          </Animated.View>
        </Animated.View>

        <Animated.Text style={[styles.name, nameStyle]} numberOfLines={1}>
          {name}
        </Animated.Text>
        {!!meta && (
          <Animated.Text style={[styles.meta, metaStyle]} numberOfLines={1}>
            {meta}
          </Animated.Text>
        )}

        <Animated.View pointerEvents="none" style={[styles.border, borderStyle]} />
      </Animated.View>
    </Pressable>
  );
}

function Chevron({ color }: { color: string }) {
  // 5×10 stroke path, padded by the stroke width so round caps aren't clipped.
  return (
    <View style={{ width: 9, height: 14 }}>
      <Svg width={9} height={14} viewBox="-2 -2 9 14">
        <Path d="M 0 0 L 5 5 L 0 10" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 124,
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
    left: 14,
    top: 14,
    width: TILE,
    height: TILE,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: PT.tile,
  },
  icon: { position: 'absolute', left: 22, top: 22, width: 40, height: 40 },
  go: {
    position: 'absolute',
    right: 14,
    top: 14,
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  // Figma chevron sits at (13,10) inside the 30px circle; −2 compensates for the stroke padding.
  chevron: { position: 'absolute', left: 11, top: 8, width: 9, height: 14 },
  name: {
    position: 'absolute',
    left: 14,
    right: 14,
    top: 80,
    fontFamily: Inter.semibold,
    fontSize: 15,
    lineHeight: 18,
  },
  meta: {
    position: 'absolute',
    left: 14,
    right: 14,
    top: 100,
    fontFamily: Inter.regular,
    fontSize: 12,
    lineHeight: 15,
  },
});
