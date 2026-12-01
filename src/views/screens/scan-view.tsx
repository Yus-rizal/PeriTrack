import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View, type LayoutRectangle } from 'react-native';
import Animated, {
  cancelAnimation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';

import { Dot, RoundButton, ScanGlyph, VGradient } from '@/views/components/primitives';
import { ease, spring } from '@/constants/motion';
import { Inter, PT } from '@/constants/peritrack';
import { useScanController, type ScanMode } from '@/controllers/use-scan-controller';
import { useEntrance } from '@/hooks/use-entrance';
import { useFocusLoop } from '@/hooks/use-focus-loop';

const START = 100; // GENTLE, after 0.1s (motion-spec §4.5)
const VF_W = 350;
const VF_H = 420;

/** VIEW · 04 Scan Asset Tag. The viewfinder is the Figma mock; a live camera needs expo-camera. */
export default function ScanView() {
  const c = useScanController();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const vfW = Math.min(width - 40, 420);
  const k = vfW / VF_W;

  const viewfinderIn = useEntrance({ y: 30, fade: true }, spring.gentle, START);
  const tabsIn = useEntrance({ y: 20, fade: true }, spring.gentle, START + 40);
  // Increasing offsets make the three buttons arrive left → right like a wave.
  const galleryIn = useEntrance({ y: 200 }, spring.gentle, START + 60);
  const shutterIn = useEntrance({ y: 240 }, spring.gentle, START + 60);
  const flashIn = useEntrance({ y: 280 }, spring.gentle, START + 60);
  const hintIn = useEntrance({ fade: true }, spring.gentle, START + 100);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 14, paddingBottom: Math.max(insets.bottom, 12) + 20 }]}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <RoundButton label="Close" onPress={c.close} bg={PT.soft} elevated={false} style={styles.close}>
          <Svg width={17} height={17} viewBox="-2 -2 17 17">
            <Path d="M 13 0 L 0 13 M 0 0 L 13 13" stroke={PT.ink} strokeWidth={2.4} strokeLinecap="round" />
          </Svg>
        </RoundButton>
        <Text style={styles.title} accessibilityRole="header">
          Scan asset tag
        </Text>
      </View>

      <Animated.View style={[{ marginTop: 16, alignSelf: 'center' }, viewfinderIn]}>
        <View style={[styles.viewfinder, { width: vfW, height: VF_H * k }]}>
          <View style={{ width: VF_W, height: VF_H, transform: [{ scale: k }], transformOrigin: 'top left' }}>
            <Viewfinder />
          </View>
        </View>
      </Animated.View>

      <Animated.View style={tabsIn}>
        <ModeTabs modes={c.modes} mode={c.mode} onChange={c.setMode} />
      </Animated.View>

      <View style={{ flex: 1, minHeight: 16 }} />

      <View style={styles.controls}>
        <Animated.View style={galleryIn}>
          <RoundButton
            label="Choose from gallery"
            size={62}
            bg={PT.soft}
            onPress={c.openGallery}>
            <GalleryIcon />
          </RoundButton>
        </Animated.View>
        <Animated.View style={shutterIn}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Scan"
            onPress={c.capture}
            style={({ pressed }) => [styles.shutter, pressed && { transform: [{ scale: 0.95 }] }]}>
            <View style={styles.shutterInner}>
              <ScanGlyph size={27} color={PT.white} weight={3.3} bar={{ w: 18, h: 3 }} />
            </View>
          </Pressable>
        </Animated.View>
        <Animated.View style={flashIn}>
          <RoundButton
            label={c.flash ? 'Turn flash off' : 'Turn flash on'}
            size={62}
            bg={c.flash ? PT.navy : PT.soft}
            onPress={c.toggleFlash}>
            <Svg width={14} height={24} viewBox="0 0 14 24">
              <Path d="M 9 0 L 0 13 L 7 13 L 5 24 L 14 9 L 7 9 L 9 0 Z" fill={c.flash ? PT.white : PT.ink} />
            </Svg>
          </RoundButton>
        </Animated.View>
      </View>

      <Animated.Text style={[styles.hint, hintIn]}>Point at the asset label to check in, assign or log a fault</Animated.Text>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Viewfinder mock with the scanning sweep (motion-spec §4.5)          */
/* Laid out on Figma's 350 × 420 grid.                                 */
/* ------------------------------------------------------------------ */

function Viewfinder() {
  const t = useSharedValue(0);
  useFocusLoop(() => {
    t.set(withRepeat(withTiming(1, { duration: 1100, easing: ease.inOut }), -1, true));
    return () => {
      cancelAnimation(t);
      t.set(0);
    };
  });

  const sweep = useAnimatedStyle(() => ({ transform: [{ translateY: interpolate(t.get(), [0, 1], [0, 30]) }] }));

  return (
    <View style={StyleSheet.absoluteFill}>
      <VGradient
        stops={[
          [0, '#DDEBF5'],
          [1, '#9DBFD6'],
        ]}
      />
      <View style={[styles.abs, { left: 0, top: 290, width: VF_W, height: 130, backgroundColor: 'rgba(127,163,187,0.35)' }]} />

      {/* Keyboard on the desk: 12 × 4 keys */}
      <View style={[styles.abs, styles.keyboard]}>
        {Array.from({ length: 4 }, (_, row) =>
          Array.from({ length: 12 }, (_, col) => (
            <View key={`${row}-${col}`} style={[styles.abs, styles.kKey, { left: 12 + col * 23, top: 10 + row * 17 }]} />
          )),
        )}
      </View>

      {/* Asset label */}
      <View style={[styles.abs, styles.label]}>
        <Text style={styles.labelText}>MYPKNTCHR022V3</Text>
      </View>

      {/* Corner brackets: frame (55,90) 240 × 162 */}
      <Bracket t={t} left={55} top={90} sx={1} sy={1} rotate={0} />
      <Bracket t={t} left={55 + 240 - 34} top={90} sx={-1} sy={1} rotate={90} />
      <Bracket t={t} left={55} top={90 + 162 - 34} sx={1} sy={-1} rotate={-90} />
      <Bracket t={t} left={55 + 240 - 34} top={90 + 162 - 34} sx={-1} sy={-1} rotate={180} />

      {/* Sweep: glow y 155 → 185, line y 158 → 188 */}
      <Animated.View style={[styles.abs, { left: 56, top: 150 }, sweep]} pointerEvents="none">
        <Svg width={240} height={20}>
          <Rect x={5} y={5} width={230} height={10} rx={5} fill={PT.linkBlue} opacity={0.18} />
          <Rect x={1} y={3} width={238} height={14} rx={7} fill={PT.linkBlue} opacity={0.08} />
        </Svg>
      </Animated.View>
      <Animated.View style={[styles.abs, styles.scanLine, sweep]} />

      {/* Detected chip */}
      <View style={[styles.abs, styles.detected]}>
        <Dot size={8} color={PT.matched} />
        <Text style={styles.detectedText}>Logitech MX Keys · Matched</Text>
      </View>
    </View>
  );
}

/**
 * One L-shaped corner bracket (34 × 34, 5px arms), rotated into position.
 * During the sweep it insets 6px toward the viewfinder centre on both axes.
 */
function Bracket({
  t,
  left,
  top,
  sx,
  sy,
  rotate,
}: {
  t: SharedValue<number>;
  left: number;
  top: number;
  sx: 1 | -1;
  sy: 1 | -1;
  rotate: number;
}) {
  const style = useAnimatedStyle(() => {
    const d = interpolate(t.get(), [0, 1], [0, 6]);
    return { transform: [{ translateX: d * sx }, { translateY: d * sy }] };
  });
  return (
    <Animated.View style={[styles.abs, { left, top }, style]}>
      <View style={{ width: 34, height: 34, transform: [{ rotate: `${rotate}deg` }] }}>
        <View style={[styles.abs, { width: 34, height: 5, borderRadius: 2.5, backgroundColor: PT.white }]} />
        <View style={[styles.abs, { width: 5, height: 34, borderRadius: 2.5, backgroundColor: PT.white }]} />
      </View>
    </Animated.View>
  );
}

/** Mode tabs with an underline that springs to the selected tab. */
function ModeTabs({
  modes,
  mode,
  onChange,
}: {
  modes: readonly ScanMode[];
  mode: ScanMode;
  onChange: (m: ScanMode) => void;
}) {
  const [layouts, setLayouts] = useState<Partial<Record<string, LayoutRectangle>>>({});
  const x = useSharedValue(-1);

  const select = (m: ScanMode) => {
    onChange(m);
    const l = layouts[m];
    if (l) x.set(withSpring(l.x + l.width / 2 - 6, spring.gentle));
  };

  const underline = useAnimatedStyle(() => ({ opacity: x.get() < 0 ? 0 : 1, transform: [{ translateX: x.get() }] }));

  return (
    <View style={styles.tabs} accessibilityRole="tablist">
      {modes.map((m) => (
        <Pressable
          key={m}
          accessibilityRole="tab"
          accessibilityState={{ selected: m === mode }}
          onPress={() => select(m)}
          hitSlop={8}
          onLayout={(e) => {
            const l = e.nativeEvent.layout;
            setLayouts((prev) => ({ ...prev, [m]: l }));
            if (m === mode && x.get() < 0) x.set(l.x + l.width / 2 - 6);
          }}>
          <Text style={[styles.tab, m === mode && styles.tabOn]}>{m}</Text>
        </Pressable>
      ))}
      <Animated.View style={[styles.underline, underline]} />
    </View>
  );
}

function GalleryIcon() {
  return (
    <Svg width={30} height={26} viewBox="-15 -13 30 26">
      <Rect x={-12.9} y={-10.3} width={25.8} height={20.7} rx={4} stroke={PT.ink} strokeWidth={2.6} fill="none" />
      <Rect x={-11.6} y={1.3} width={23.3} height={7.8} rx={1.3} fill={PT.ink} />
      <Rect x={2.6} y={-6.5} width={5.2} height={5.2} rx={2.6} fill={PT.ink} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PT.white, paddingHorizontal: 20 },
  abs: { position: 'absolute' },
  header: { height: 46, justifyContent: 'center', alignItems: 'center' },
  close: { position: 'absolute', left: 4 },
  title: { fontFamily: Inter.medium, fontSize: 20, color: PT.ink },
  viewfinder: { borderRadius: 30, borderCurve: 'continuous', overflow: 'hidden' },
  keyboard: {
    left: 25,
    top: 260,
    width: 300,
    height: 90,
    borderRadius: 16,
    backgroundColor: '#E8EEF3',
    boxShadow: '0 10px 24px rgba(13, 26, 38, 0.18)',
  },
  kKey: { width: 19, height: 13, borderRadius: 3, backgroundColor: PT.white },
  label: {
    left: 58,
    top: 155,
    width: 233,
    height: 36,
    backgroundColor: PT.white,
    boxShadow: '0 10px 24px rgba(13, 26, 38, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelText: { fontFamily: Inter.semibold, fontSize: 16, letterSpacing: 0.64, color: PT.ink },
  scanLine: { left: 65, top: 158, width: 219, height: 3, borderRadius: 1.3, backgroundColor: PT.linkBlue },
  detected: {
    left: 63,
    top: 24,
    width: 224,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.92)',
    boxShadow: '0 4px 12px rgba(13, 26, 38, 0.10)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    gap: 8,
  },
  detectedText: { fontFamily: Inter.medium, fontSize: 12, color: PT.ink },
  tabs: { flexDirection: 'row', justifyContent: 'center', gap: 30, marginTop: 26, paddingBottom: 10, paddingLeft: 30 },
  tab: { fontFamily: Inter.regular, fontSize: 14, color: PT.grey },
  tabOn: { fontFamily: Inter.bold, color: '#020202' },
  underline: { position: 'absolute', left: 0, bottom: 0, width: 12, height: 3, borderRadius: 1.5, backgroundColor: PT.navy },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 36 },
  shutter: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: PT.white,
    borderWidth: 3,
    borderColor: PT.shutterRing,
    boxShadow: '0 6px 16px rgba(13, 26, 38, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: PT.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: {
    marginTop: 26,
    marginHorizontal: 30,
    fontFamily: Inter.regular,
    fontSize: 12,
    lineHeight: 17,
    color: PT.grey,
    textAlign: 'center',
  },
});
