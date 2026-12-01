import { Image, type ImageSource } from 'expo-image';
import { useId } from 'react';
import { View } from 'react-native';
import Animated, {
  cancelAnimation,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';

import { ease, spring } from '@/constants/motion';
import { useFocusLoop } from '@/hooks/use-focus-loop';

// Onboarding hero loop, from the Figma `hero` component variants:
// Rest →(1.2s ease-in-out) Lean →(1.0s) Peak →(1.1s) Settle →(GENTLE) Rest, forever.
// Values below are measured off the variants, relative to Rest (RN rotation sign).
const STEPS = [0, 1, 2, 3, 4];
const ART_Y = [0, -12, -16, -3, 0];
const ART_SCALE = [1, 1.03, 1.04, 1, 1];
const ART_ROT = [0, -2, 2, -0.5, 0];
const SHADOW_SX = [1, 0.875, 0.79, 0.967, 1];
const SHADOW_SY = [1, 0.86, 0.73, 0.95, 1];
const SHADOW_OP = [0.12, 0.08, 0.06, 0.11, 0.12];
/** Extra layer blur per step, on top of the page's base blur (spec: 8 · 10 · 12 · 8 on pages 1–2, 6 · 8 · 10 · 6 on page 3). */
const SHADOW_BLUR_EXTRA = [0, 2, 4, 0, 0];
const MAX_EXTRA_BLUR = 4;

type Props = {
  source: ImageSource;
  /** Art box (Figma size at Rest). */
  art: { width: number; height: number };
  /** Floor shadow ellipse, centred horizontally under the art; `top` is from the art's top. */
  floor: { width: number; height: number; top: number; blur: number };
  /** Only the visible pager page runs its loop (motion-spec §4.0). */
  active: boolean;
};

export function FloatingHero({ source, art, floor, active }: Props) {
  const t = useSharedValue(0);

  useFocusLoop(() => {
    if (!active) return undefined;
    t.set(
      withRepeat(
        withSequence(
          withTiming(1, { duration: 1200, easing: ease.inOut }),
          withTiming(2, { duration: 1000, easing: ease.inOut }),
          withTiming(3, { duration: 1100, easing: ease.inOut }),
          withSpring(4, spring.gentle),
          withTiming(0, { duration: 0 }),
        ),
        -1,
      ),
    );
    return () => {
      cancelAnimation(t);
      t.set(0); // the page is off-screen by now, so snapping back to Rest is invisible
    };
  }, active);

  const artStyle = useAnimatedStyle(() => {
    const v = t.get();
    const i = (out: number[]) => interpolate(v, STEPS, out, Extrapolation.CLAMP);
    return {
      transform: [{ translateY: i(ART_Y) }, { scale: i(ART_SCALE) }, { rotate: `${i(ART_ROT)}deg` }],
    };
  });

  const shadowStyle = useAnimatedStyle(() => {
    const v = t.get();
    const i = (out: number[]) => interpolate(v, STEPS, out, Extrapolation.CLAMP);
    return {
      opacity: i(SHADOW_OP) / 0.12,
      transform: [{ scaleX: i(SHADOW_SX) }, { scaleY: i(SHADOW_SY) }],
    };
  });

  // RN can't animate a blur radius, so a sharp (base blur) and a soft (base + 4) shadow are
  // stacked and cross-faded: the mix tracks the extra blur at each step.
  const softMix = useAnimatedStyle(() => ({
    opacity: interpolate(t.get(), STEPS, SHADOW_BLUR_EXTRA, Extrapolation.CLAMP) / MAX_EXTRA_BLUR,
  }));
  const sharpMix = useAnimatedStyle(() => ({
    opacity: 1 - interpolate(t.get(), STEPS, SHADOW_BLUR_EXTRA, Extrapolation.CLAMP) / MAX_EXTRA_BLUR,
  }));

  const softBlur = floor.blur + MAX_EXTRA_BLUR;
  const boxH = Math.max(art.height, floor.top + floor.height + softBlur);
  const shadowBoxW = floor.width + softBlur * 2;
  const shadowBoxH = floor.height + softBlur * 2;

  return (
    <View style={{ width: Math.max(art.width, shadowBoxW), height: boxH, alignItems: 'center' }}>
      <Animated.View
        style={[
          { position: 'absolute', top: floor.top - softBlur, width: shadowBoxW, height: shadowBoxH, alignItems: 'center', justifyContent: 'center' },
          shadowStyle,
        ]}>
        <Animated.View style={[{ position: 'absolute' }, sharpMix]}>
          <SoftEllipse width={floor.width} height={floor.height} blur={floor.blur} opacity={0.12} />
        </Animated.View>
        <Animated.View style={[{ position: 'absolute' }, softMix]}>
          <SoftEllipse width={floor.width} height={floor.height} blur={softBlur} opacity={0.12} />
        </Animated.View>
      </Animated.View>
      <Animated.View style={[{ width: art.width, height: art.height }, artStyle]}>
        <Image source={source} style={{ width: art.width, height: art.height }} contentFit="contain" />
      </Animated.View>
    </View>
  );
}

/** Ellipse with a layer blur, approximated with a radial gradient. */
function SoftEllipse({ width, height, blur, opacity, color = '#0D2433' }: { width: number; height: number; blur: number; opacity: number; color?: string }) {
  const id = useId();
  const w = width + blur * 2;
  const h = height + blur * 2;
  const solid = Math.max(0, 1 - (blur * 2) / w);
  return (
    <Svg width={w} height={h}>
      <Defs>
        <RadialGradient id={id} cx="50%" cy="50%" rx="50%" ry="50%">
          <Stop offset={0} stopColor={color} stopOpacity={opacity} />
          <Stop offset={solid * 0.6} stopColor={color} stopOpacity={opacity} />
          <Stop offset={1} stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse cx={w / 2} cy={h / 2} rx={w / 2} ry={h / 2} fill={`url(#${id})`} />
    </Svg>
  );
}
