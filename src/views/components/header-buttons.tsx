import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { ease, spring } from '@/constants/motion';
import { PT } from '@/constants/peritrack';

const SIZE = 46;

/** Notifications bell with the ring loop (docs/motion-spec.md §4.2 "Bell"). */
export function BellButton({ onPress, hasUnread = true }: { onPress?: () => void; hasUnread?: boolean }) {
  const reduceMotion = useReducedMotion();
  const rot = useSharedValue(0);
  const badge = useSharedValue(9);

  useFocusEffect(
    useCallback(() => {
      if (reduceMotion) return;
      rot.set(
        withRepeat(
          withSequence(
            withDelay(2500, withTiming(-16, { duration: 120, easing: ease.out })),
            withTiming(16, { duration: 160, easing: ease.inOut }),
            withTiming(-6, { duration: 140, easing: ease.inOut }),
            withSpring(0, spring.bouncy),
          ),
          -1,
        ),
      );
      badge.set(
        withRepeat(
          withSequence(
            withDelay(2500, withTiming(12, { duration: 120, easing: ease.out })),
            withTiming(11, { duration: 160, easing: ease.inOut }),
            withTiming(10, { duration: 140, easing: ease.inOut }),
            withSpring(9, spring.bouncy),
          ),
          -1,
        ),
      );
      return () => {
        cancelAnimation(rot);
        cancelAnimation(badge);
        rot.set(0);
        badge.set(9);
      };
    }, [reduceMotion, rot, badge]),
  );

  // Rotates around the button centre (23,23).
  const bellStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${rot.get()}deg` }] }));
  // Badge grows around its own centre.
  const badgeStyle = useAnimatedStyle(() => ({ transform: [{ scale: badge.get() / 9 }] }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={hasUnread ? 'Notifications, unread' : 'Notifications'}
      onPress={onPress}
      hitSlop={4}
      style={styles.btn}>
      <View style={[styles.circle, { backgroundColor: PT.white }]} />
      <Animated.View style={[StyleSheet.absoluteFill, bellStyle]}>
        <View style={styles.bellBody} />
        <View style={styles.bellRim} />
        <View style={styles.bellClapper} />
      </Animated.View>
      {hasUnread && <Animated.View style={[styles.badge, badgeStyle]} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { width: SIZE, height: SIZE },
  circle: { ...StyleSheet.absoluteFill, borderRadius: SIZE / 2 },
  bellBody: {
    position: 'absolute',
    left: 23 - 6.5,
    top: 23 - 8,
    width: 13,
    height: 12,
    borderRadius: 6.7,
    backgroundColor: PT.ink,
  },
  bellRim: {
    position: 'absolute',
    left: 23 - 8.5,
    top: 23 + 3,
    width: 17,
    height: 3,
    borderRadius: 1.44,
    backgroundColor: PT.ink,
  },
  bellClapper: {
    position: 'absolute',
    left: 23 - 2,
    top: 23 + 7,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: PT.ink,
  },
  badge: {
    position: 'absolute',
    left: 32,
    top: 4,
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: PT.red,
    borderWidth: 1.5,
    borderColor: PT.white,
  },
});
