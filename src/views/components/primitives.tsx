import { useId, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { PT, shadow } from '@/constants/peritrack';

/**
 * Linear gradient filling its parent. Vertical (top → bottom) by default, matching Figma's
 * rotated LINEAR fills; pass `diagonal` for top-left → bottom-right (scan FAB, blue buttons),
 * or `horizontal` for left → right (Return all devices button).
 */
export function VGradient({
  stops,
  diagonal = false,
  horizontal = false,
}: {
  stops: [offset: number, color: string][];
  diagonal?: boolean;
  horizontal?: boolean;
}) {
  const id = useId();
  return (
    <Svg style={StyleSheet.absoluteFill} preserveAspectRatio="none" viewBox="0 0 1 1" pointerEvents="none">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2={diagonal || horizontal ? '1' : '0'} y2={horizontal ? '0' : '1'}>
          {stops.map(([o, c]) => (
            <Stop key={o} offset={o} stopColor={c} />
          ))}
        </LinearGradient>
      </Defs>
      <Rect width={1} height={1} fill={`url(#${id})`} />
    </Svg>
  );
}

export const HERO_STOPS: [number, string][] = [
  [0, PT.heroTop],
  [1, PT.heroBottom],
];

/** Blue gradient of the scan FAB, Add-user sheet button and toast actions. */
export const BLUE_STOPS: [number, string][] = [
  [0, PT.gradTop],
  [1, PT.gradBottom],
];

/**
 * Soft glow: a Figma ellipse with a layer blur. RN can't blur, so this draws a radial
 * gradient whose solid core is `size` and whose falloff extends `blur` px past the edge.
 * Place it by its centre — the rendered box is `size + 2 * blur`.
 */
export function Glow({ size, blur, color = '#FFFFFF', opacity }: { size: number; blur: number; color?: string; opacity: number }) {
  const id = useId();
  const box = size + blur * 2;
  const solid = Math.max(0, (size / 2 - blur / 2) / (box / 2));
  return (
    <Svg width={box} height={box} pointerEvents="none">
      <Defs>
        <RadialGradient id={id} cx="50%" cy="50%" r="50%">
          <Stop offset={0} stopColor={color} stopOpacity={opacity} />
          <Stop offset={solid} stopColor={color} stopOpacity={opacity} />
          <Stop offset={1} stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={box / 2} cy={box / 2} r={box / 2} fill={`url(#${id})`} />
    </Svg>
  );
}

/** 46px white circular icon button (back / more / close). */
export function RoundButton({
  onPress,
  label,
  children,
  bg = PT.white,
  elevated = true,
  size = 46,
  style,
}: {
  onPress?: () => void;
  label: string;
  children: ReactNode;
  bg?: string;
  elevated?: boolean;
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: bg,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: pressed ? 0.7 : 1,
        },
        elevated && { boxShadow: shadow.button },
        style,
      ]}>
      {children}
    </Pressable>
  );
}

export function ChevronLeft({ color = PT.ink }: { color?: string }) {
  return (
    <Svg width={11} height={19} viewBox="-2 -2 11 19">
      <Path d="M 7 0 L 0 7.5 L 7 15" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

/** Scan-frame glyph (4 corner brackets + centre line), drawn from Figma rect data. */
export function ScanGlyph({ size, color, weight, bar }: { size: number; color: string; weight: number; bar?: { w: number; h: number } }) {
  const arm = size * 0.39; // bracket arm length relative to glyph size
  const r = weight / 2;
  const s = size;
  return (
    <View style={{ width: s, height: s }}>
      <Svg width={s} height={s}>
        {/* top-left */}
        <Rect x={0} y={0} width={arm} height={weight} rx={r} fill={color} />
        <Rect x={0} y={0} width={weight} height={arm} rx={r} fill={color} />
        {/* top-right */}
        <Rect x={s - arm} y={0} width={arm} height={weight} rx={r} fill={color} />
        <Rect x={s - weight} y={0} width={weight} height={arm} rx={r} fill={color} />
        {/* bottom-left */}
        <Rect x={0} y={s - weight} width={arm} height={weight} rx={r} fill={color} />
        <Rect x={0} y={s - arm} width={weight} height={arm} rx={r} fill={color} />
        {/* bottom-right */}
        <Rect x={s - arm} y={s - weight} width={arm} height={weight} rx={r} fill={color} />
        <Rect x={s - weight} y={s - arm} width={weight} height={arm} rx={r} fill={color} />
        {bar && <Rect x={(s - bar.w) / 2} y={(s - bar.h) / 2} width={bar.w} height={bar.h} rx={bar.h / 2} fill={color} />}
      </Svg>
    </View>
  );
}

/** Small "9:41"-free status dot used in chips. */
export function Dot({ size, color }: { size: number; color: string }) {
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }} />;
}
