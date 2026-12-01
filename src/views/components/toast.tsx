import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ease, spring } from '@/constants/motion';
import { Inter, PT } from '@/constants/peritrack';
import { CheckIcon } from '@/views/components/line-icons';

const HIDDEN = -140;

/**
 * 05b · Admin (User added) toast: slides down from above the screen with the GENTLE spring
 * while `message` is set, and slides back up when it clears (motion-spec §4.6).
 */
export function SuccessToast({ message }: { message: string | null }) {
  const insets = useSafeAreaInsets();
  const y = useSharedValue(HIDDEN);
  // Keep showing the last text while the toast slides away.
  const [text, setText] = useState(message);
  if (message && message !== text) setText(message);

  useEffect(() => {
    y.set(message ? withSpring(0, spring.gentle) : withTiming(HIDDEN, { duration: 300, easing: ease.out }));
  }, [message, y]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.toast, { top: insets.top + 8 }, style]}
      accessibilityLiveRegion="polite"
      accessibilityRole="alert">
      <View style={styles.ok}>
        <CheckIcon />
      </View>
      <Text style={styles.text} numberOfLines={1}>
        {text}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: 20,
    right: 20,
    height: 56,
    borderRadius: 18,
    borderCurve: 'continuous',
    backgroundColor: PT.ink,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 12,
  },
  ok: { width: 28, height: 28, borderRadius: 14, backgroundColor: PT.toastOk, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, fontFamily: Inter.semibold, fontSize: 14, color: PT.white },
});
