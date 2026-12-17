import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { ease, spring } from '@/constants/motion';
import { Inter, PT } from '@/constants/peritrack';
import { useEntrance } from '@/hooks/use-entrance';
import { useFocusLoop } from '@/hooks/use-focus-loop';
import { BLUE_STOPS, ScanGlyph, VGradient } from '@/views/components/primitives';
import { StockIcon } from '@/views/components/stock-icons';

const NAV_MIN_HEIGHT = 88;
const FAB_RING = 86;
const FAB_BTN = 74;
/** FAB centre below the nav's top edge (Figma dashboards, 2026-12-12: nav y 756, FAB centre y 773). */
const FAB_DROP = 17;
/** How far the FAB's ring still rises above the nav. */
export const FAB_RISE = FAB_RING / 2 - FAB_DROP;
const ICON = 28;

export function useNavHeight() {
  const insets = useSafeAreaInsets();
  return Math.max(NAV_MIN_HEIGHT, 54 + insets.bottom);
}

type Props = {
  /** The tab this screen is: navy icon + Semi Bold label; the other tab is grey. */
  active: 'home' | 'stock';
  onHome?: () => void;
  onStock?: () => void;
  onScan: () => void;
  /** Delay before the FAB springs up from below the nav (entrance). */
  fabDelay?: number;
};

/** Fixed bottom nav with the centred scan FAB (Figma 01c / 06: Home · scan · Stock). */
export function BottomNav({ active, onHome, onStock, onScan, fabDelay = 0 }: Props) {
  const height = useNavHeight();
  const homeOn = active === 'home';

  return (
    <>
      <View style={[styles.nav, { height }]}>
        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Home"
          accessibilityState={{ selected: homeOn }}
          onPress={homeOn ? undefined : onHome}
          hitSlop={12}
          style={styles.home}>
          <Svg width={20} height={21} viewBox="0 0 20 20.5">
            <Path
              d="M 0 8.5 L 10 0 L 20 8.5 L 20 18.5 C 20 19.83 19.33 20.5 18 20.5 L 2 20.5 C 0.67 20.5 0 19.83 0 18.5 L 0 8.5 Z"
              fill={homeOn ? PT.navy : PT.navIcon}
            />
          </Svg>
          <Text style={[styles.label, homeOn && styles.labelOn]}>Home</Text>
        </Pressable>
        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Stock"
          accessibilityState={{ selected: !homeOn }}
          onPress={homeOn ? onStock : undefined}
          hitSlop={12}
          style={styles.stock}>
          <StockIcon color={homeOn ? PT.navIcon : PT.navy} />
          <Text style={[styles.label, !homeOn && styles.labelOn]}>Stock</Text>
        </Pressable>
      </View>
      <ScanFab onPress={onScan} bottom={height - FAB_DROP - FAB_RING / 2} delay={fabDelay} />
    </>
  );
}

/**
 * Scan FAB — Default / Hover / Pressed plus the idle "scanning" loop (motion-spec §4.2 "Scan FAB"):
 * the scan line sweeps down the brackets while a ring pulses out from behind the button.
 * Hover and press stop the loop and park the line in the centre.
 */
function ScanFab({ onPress, bottom, delay }: { onPress: () => void; bottom: number; delay: number }) {
  const entrance = useEntrance({ y: 194 }, spring.gentle, delay);
  const line = useSharedValue(0); // 0 = top (y 6), 1 = bottom (y 19.4), 0.5 = centre
  const ring = useSharedValue(0); // 0 = 74px @ 0.45, 1 = 104px @ 0
  const h = useSharedValue(0);
  const p = useSharedValue(0);
  const [engaged, setEngaged] = useState(false);

  useFocusLoop(() => {
    if (engaged) {
      line.set(withSpring(0.5, spring.quick));
      ring.set(1); // ring hidden while hovered/pressed
      return undefined;
    }
    line.set(
      withRepeat(
        withSequence(
          withDelay(800, withTiming(1, { duration: 900, easing: ease.inOut })),
          withTiming(0, { duration: 700, easing: ease.inOut }),
          withTiming(0, { duration: 250 }),
        ),
        -1,
      ),
    );
    ring.set(
      withRepeat(
        withSequence(
          withTiming(0, { duration: 0 }),
          withDelay(800, withTiming(1, { duration: 900, easing: ease.inOut })),
          withTiming(1, { duration: 950 }),
        ),
        -1,
      ),
    );
    return () => {
      cancelAnimation(line);
      cancelAnimation(ring);
      line.set(0);
      ring.set(0);
    };
  }, engaged);

  const btnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - p.get() * (1 - 68 / FAB_BTN) }],
  }));
  // Icon 28 → 32 on hover, → 24 when pressed (the button shrink already accounts for some of it).
  const iconStyle = useAnimatedStyle(() => {
    const target = 1 + (4 / ICON) * h.get() * (1 - p.get()) - (4 / ICON) * p.get();
    const btn = 1 - p.get() * (1 - 68 / FAB_BTN);
    return { transform: [{ scale: target / btn }] };
  });
  const lineStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(line.get(), [0, 1], [6, 19.4]) }],
  }));
  const ringStyle = useAnimatedStyle(() => ({
    opacity: interpolate(ring.get(), [0, 1], [0.45, 0]),
    transform: [{ scale: interpolate(ring.get(), [0, 1], [1, 104 / FAB_BTN]) }],
  }));

  return (
    <Animated.View style={[styles.fabWrap, { bottom }, entrance]}>
      <Animated.View style={[styles.pulse, ringStyle]} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Scan asset tag"
        onHoverIn={() => {
          h.set(withSpring(1, spring.bouncy));
          setEngaged(true);
        }}
        onHoverOut={() => {
          h.set(withSpring(0, spring.gentle));
          setEngaged(false);
        }}
        onPressIn={() => {
          p.set(withSpring(1, spring.quick));
          setEngaged(true);
        }}
        onPressOut={() => {
          p.set(withSpring(0, spring.gentle));
          setEngaged(false);
        }}
        onPress={onPress}
        style={styles.ring}>
        <Animated.View style={[styles.fab, btnStyle]}>
          <VGradient stops={BLUE_STOPS} diagonal />
          <Animated.View style={[styles.icon, iconStyle]}>
            <View style={styles.brackets}>
              <ScanGlyph size={24} color={PT.white} weight={2.6} />
            </View>
            <Animated.View style={[styles.scanLine, lineStyle]} />
          </Animated.View>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  nav: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: PT.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderCurve: 'continuous',
    boxShadow: '0 -6px 20px rgba(13, 26, 38, 0.08)',
  },
  // Icons with their labels (13, Figma 01c / 06) centred under them: Home at x 70, Stock 70px from the right.
  home: { position: 'absolute', left: 40, width: 60, top: 23, alignItems: 'center' },
  stock: { position: 'absolute', right: 40, width: 60, top: 23, alignItems: 'center', gap: 1 },
  label: { fontFamily: Inter.regular, fontSize: 13, lineHeight: 16, color: PT.navIcon },
  labelOn: { fontFamily: Inter.semibold, color: PT.navy },
  fabWrap: {
    position: 'absolute',
    alignSelf: 'center',
    width: FAB_RING,
    height: FAB_RING,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulse: {
    position: 'absolute',
    width: FAB_BTN,
    height: FAB_BTN,
    borderRadius: FAB_BTN / 2,
    backgroundColor: PT.gradTop,
  },
  ring: {
    width: FAB_RING,
    height: FAB_RING,
    borderRadius: FAB_RING / 2,
    backgroundColor: PT.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    width: FAB_BTN,
    height: FAB_BTN,
    borderRadius: FAB_BTN / 2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { width: ICON, height: ICON },
  brackets: { position: 'absolute', left: 2, top: 2 },
  scanLine: {
    position: 'absolute',
    left: 6,
    top: 0,
    width: 16,
    height: 2.6,
    borderRadius: 1.3,
    backgroundColor: PT.white,
    boxShadow: '0 0 6px rgba(255, 255, 255, 0.8)',
  },
});
