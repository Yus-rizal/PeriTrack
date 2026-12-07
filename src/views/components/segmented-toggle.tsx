import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { spring } from '@/constants/motion';
import { Inter, PT, shadow } from '@/constants/peritrack';

/**
 * Segmented control from the bottom sheets (05a Role, 06a/06b Product type): 36 tall, r 14, `#F4F6F8`,
 * white knob inset 4 that slides with the QUICK spring. Options share the width equally.
 */
export function SegmentedToggle<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  const [width, setWidth] = useState(0);
  const knobW = Math.max(0, (width - 8) / options.length);
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const pos = useSharedValue(index);

  useEffect(() => {
    pos.set(withSpring(index, spring.quick));
  }, [index, pos]);

  const knob = useAnimatedStyle(() => ({
    width: knobW,
    transform: [{ translateX: pos.get() * knobW }],
  }));

  return (
    <View style={styles.segment} onLayout={(e) => setWidth(e.nativeEvent.layout.width)} accessibilityRole="radiogroup">
      {width > 0 && <Animated.View style={[styles.knob, knob]} />}
      {options.map((o) => {
        const selected = value === o.value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onChange(o.value)}
            style={styles.option}>
            <Text style={[styles.optionText, selected && styles.optionTextOn]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  segment: {
    height: 36,
    borderRadius: 14,
    backgroundColor: PT.bg,
    flexDirection: 'row',
    padding: 4,
  },
  knob: {
    position: 'absolute',
    left: 4,
    top: 4,
    height: 29,
    borderRadius: 11,
    backgroundColor: PT.white,
    boxShadow: shadow.segment,
  },
  option: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  optionText: { fontFamily: Inter.medium, fontSize: 14, color: PT.grey },
  optionTextOn: { fontFamily: Inter.semibold, color: PT.ink },
});
