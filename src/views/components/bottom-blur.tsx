import RNMaskedView from '@react-native-masked-view/masked-view';
import { BlurView } from 'expo-blur';
import { useId, type ComponentRef, type ComponentType, type ReactElement, type RefObject } from 'react';
import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

// masked-view 0.3.2 ships class-style typings that don't match React 19's JSX types; same component, typed props.
const MaskedView = RNMaskedView as unknown as ComponentType<ViewProps & { maskElement: ReactElement }>;

/** The view the blur samples on Android: wrap the content behind the blur in a `BlurTargetView` with this ref. */
export type BlurTarget = RefObject<ComponentRef<typeof View> | null>;

/**
 * Progressive bottom blur (Figma 01b user-list / 03 bottom-blur): clear at the top, 10px blur at the bottom.
 * expo-blur only blurs evenly, so a top-to-bottom gradient mask fades it in. Pinned to the bottom of its
 * parent; pass the height in `style`. Touches pass through. Render it after the content it covers so the
 * blur keeps updating as that content changes (expo-blur known issue).
 */
export function BottomBlur({ target, style }: { target?: BlurTarget; style?: StyleProp<ViewStyle> }) {
  const id = useId();
  return (
    <MaskedView
      pointerEvents="none"
      style={[styles.pin, style]}
      maskElement={
        <Svg style={StyleSheet.absoluteFill} preserveAspectRatio="none" viewBox="0 0 1 1">
          <Defs>
            <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <Stop offset={0} stopColor="#000" stopOpacity={0} />
              <Stop offset={1} stopColor="#000" stopOpacity={1} />
            </LinearGradient>
          </Defs>
          <Rect width={1} height={1} fill={`url(#${id})`} />
        </Svg>
      }>
      <BlurView
        intensity={30}
        tint="light"
        blurTarget={target}
        blurMethod="dimezisBlurViewSdk31Plus"
        style={StyleSheet.absoluteFill}
      />
    </MaskedView>
  );
}

const styles = StyleSheet.create({
  pin: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});
