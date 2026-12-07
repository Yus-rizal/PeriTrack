import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type TextInputInstance,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, {
  cancelAnimation,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { Glow, HERO_STOPS, VGradient } from '@/views/components/primitives';
import { ease, spring } from '@/constants/motion';
import { Inter, PT, shadow } from '@/constants/peritrack';
import { useLoginController } from '@/controllers/use-login-controller';
import { useEntrance } from '@/hooks/use-entrance';
import { useFocusLoop } from '@/hooks/use-focus-loop';

const START = 200; // entrance starts after 0.2s (motion-spec §4.1)
const STAGGER = 50;
const HERO_W = 350;
const HERO_H = 282;

/** VIEW · 00 Login */
export default function LoginView() {
  const c = useLoginController();
  const insets = useSafeAreaInsets();
  const passwordRef = useRef<TextInputInstance>(null);

  const heroIn = useEntrance({ y: 30, fade: true }, spring.gentle, START);
  const welcomeIn = useEntrance({ y: 20, fade: true }, spring.gentle, START + STAGGER);
  const idIn = useEntrance({ y: 60, fade: true }, spring.gentle, START + STAGGER * 2);
  const pwIn = useEntrance({ y: 90, fade: true }, spring.gentle, START + STAGGER * 3);
  const optionsIn = useEntrance({ fade: true }, spring.gentle, START + STAGGER * 4);
  const buttonIn = useEntrance({ y: 180 }, spring.gentle, START + STAGGER * 4);
  const footerIn = useEntrance({ fade: true }, spring.gentle, START + STAGGER * 5);

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[styles.content, { paddingTop: insets.top + 12, paddingBottom: Math.max(insets.bottom, 12) + 8 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <Animated.View style={heroIn}>
            <LoginHero />
          </Animated.View>

          <Animated.View style={[styles.welcome, welcomeIn]}>
            <Text style={styles.h1} accessibilityRole="header">
              Welcome back
            </Text>
            <Text style={styles.sub}>Sign in to track and manage IT peripherals</Text>
          </Animated.View>

          <Animated.View style={[styles.input, idIn]}>
            <UserIcon />
            <TextInput
              style={styles.inputText}
              placeholder="Staff ID or work email"
              placeholderTextColor={PT.grey}
              value={c.staffId}
              onChangeText={c.setStaffId}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              textContentType="username"
              autoComplete="username"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
              editable={!c.signingIn}
            />
          </Animated.View>

          <Animated.View style={[styles.input, { marginTop: 12 }, pwIn]}>
            <LockIcon />
            <TextInput
              ref={passwordRef}
              style={styles.inputText}
              placeholder="Password"
              placeholderTextColor={PT.grey}
              value={c.password}
              onChangeText={c.setPassword}
              secureTextEntry={!c.showPassword}
              textContentType="password"
              autoComplete="current-password"
              returnKeyType="go"
              onSubmitEditing={c.signIn}
              editable={!c.signingIn}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={c.showPassword ? 'Hide password' : 'Show password'}
              onPress={c.togglePassword}
              hitSlop={10}
              style={styles.eye}>
              <EyeIcon />
            </Pressable>
          </Animated.View>

          <View style={{ flex: 1, minHeight: 32 }} />

          <Animated.View style={[styles.options, optionsIn]}>
            <Pressable
              accessibilityRole="switch"
              accessibilityState={{ checked: c.remember }}
              accessibilityLabel="Remember me"
              onPress={c.toggleRemember}
              hitSlop={8}
              style={styles.rememberRow}>
              <Toggle on={c.remember} />
              <Text style={styles.remember}>Remember me</Text>
            </Pressable>
            <Pressable
              accessibilityRole="link"
              onPress={c.forgotPassword}
              hitSlop={8}>
              <Text style={styles.forgot}>Forgot password?</Text>
            </Pressable>
          </Animated.View>

          <Animated.View style={[styles.buttonSlot, buttonIn]}>
            <SignInButton signingIn={c.signingIn} onPress={c.signIn} />
          </Animated.View>

          <Animated.Text style={[styles.footer, footerIn]}>Need access? Contact IT Helpdesk</Animated.Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Hero card with the float loop (motion-spec §4.1 "Hero float")        */
/* ------------------------------------------------------------------ */

function LoginHero() {
  const { width } = useWindowDimensions();
  const cardW = Math.min(width - 40, 420);
  const k = cardW / HERO_W; // the artwork is laid out on Figma's 350px grid and scaled to fit
  const t = useSharedValue(0);

  useFocusLoop(() => {
    t.set(withRepeat(withTiming(1, { duration: 1800, easing: ease.inOut }), -1, true));
    return () => {
      cancelAnimation(t);
      t.set(0);
    };
  });

  const monitor = useAnimatedStyle(() => ({ transform: [{ translateY: interpolate(t.get(), [0, 1], [0, -8]) }] }));
  const keyboard = useAnimatedStyle(() => ({ transform: [{ translateY: interpolate(t.get(), [0, 1], [0, 6]) }] }));
  const mouse = useAnimatedStyle(() => ({ transform: [{ translateY: interpolate(t.get(), [0, 1], [0, -7]) }] }));
  const glow = useAnimatedStyle(() => ({ transform: [{ scale: interpolate(t.get(), [0, 1], [1, 230 / 200]) }] }));
  const dot = useAnimatedStyle(() => ({ opacity: interpolate(t.get(), [0, 1], [1, 0.35]) }));

  return (
    <View style={[styles.hero, { width: cardW, height: HERO_H * k }]}>
      <VGradient stops={HERO_STOPS} />
      <View style={{ width: HERO_W, height: HERO_H, transform: [{ scale: k }], transformOrigin: 'top left' }}>
        <Animated.View style={[styles.abs, { left: 175 - 150, top: 140 - 150 }, glow]}>
          <Glow size={200} blur={50} opacity={0.22} />
        </Animated.View>

        <Animated.View style={[styles.tile, { left: 115, top: 70, width: 120, height: 104 }, monitor]}>
          <View style={[styles.abs, { left: 26, top: 22 }]}>
            <View style={[styles.r, { width: 68, height: 44, borderRadius: 6, backgroundColor: PT.slateDark }]} />
            <View style={[styles.r, { left: 6, top: 6, width: 56, height: 32, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.35)' }]} />
            <View style={[styles.r, { left: 30, top: 44, width: 8, height: 12, backgroundColor: PT.slateDark }]} />
            <View style={[styles.r, { left: 18, top: 54, width: 32, height: 6, borderRadius: 3, backgroundColor: PT.slateDark }]} />
          </View>
        </Animated.View>

        <Animated.View style={[styles.tile, { left: 30, top: 176, width: 108, height: 62 }, keyboard]}>
          <View style={[styles.abs, { left: 16, top: 15 }]}>
            <View style={[styles.r, { width: 76, height: 32, borderRadius: 6, backgroundColor: PT.slate }]} />
            {[6, 15].flatMap((y) =>
              Array.from({ length: 7 }, (_, i) => (
                <View key={`${y}-${i}`} style={[styles.r, styles.key, { left: 6 + i * 9.4, top: y }]} />
              )),
            )}
            <View style={[styles.r, { left: 20, top: 24, width: 36, height: 4.8, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.8)' }]} />
          </View>
        </Animated.View>

        <Animated.View style={[styles.tile, { left: 262, top: 120, width: 64, height: 84 }, mouse]}>
          <View style={[styles.abs, { left: 14, top: 14 }]}>
            <View style={[styles.r, { width: 36, height: 56, borderRadius: 18, backgroundColor: PT.slate }]} />
            <View style={[styles.r, { left: 16, top: 6, width: 4, height: 14, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.85)' }]} />
          </View>
        </Animated.View>

        <View style={[styles.statsChip, { left: 170, top: 226 }]}>
          <Animated.View style={[styles.statsDot, dot]} />
          <Text style={styles.statsText}>1,248 assets</Text>
        </View>

        <Text style={[styles.wordmark, { left: 14, top: 13 }]}>PeriTrack</Text>
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Remember-me toggle — BOUNCY (motion-spec §4.1)                      */
/* ------------------------------------------------------------------ */

function Toggle({ on }: { on: boolean }) {
  const p = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    p.set(withSpring(on ? 1 : 0, spring.bouncy));
  }, [on, p]);
  const track = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(Math.min(Math.max(p.get(), 0), 1), [0, 1], [PT.toggleOff, PT.navy]),
  }));
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(p.get(), [0, 1], [3, 19]) }] }));
  return (
    <Animated.View style={[styles.track, track]}>
      <Animated.View style={[styles.knob, knob]} />
    </Animated.View>
  );
}

/* ------------------------------------------------------------------ */
/* Sign in → "signing in" morph — 0.4s ease-in-out (motion-spec §4.1)  */
/* ------------------------------------------------------------------ */

function SignInButton({ signingIn, onPress }: { signingIn: boolean; onPress: () => void }) {
  const [slotW, setSlotW] = useState(0);
  const m = useSharedValue(0);
  const spin = useSharedValue(0);

  useEffect(() => {
    if (!signingIn) {
      // Sign-in failed: morph back to the full button.
      m.set(withTiming(0, { duration: 400, easing: ease.inOut }));
      return;
    }
    m.set(withTiming(1, { duration: 400, easing: ease.inOut }));
    spin.set(withRepeat(withTiming(1, { duration: 900, easing: ease.inOut }), -1, false));
    // The controller signs in; this view only plays the morph while it waits.
    return () => {
      cancelAnimation(spin);
    };
  }, [signingIn, m, spin]);

  const bg = useAnimatedStyle(() => ({ width: interpolate(m.get(), [0, 1], [slotW || 350, 58]) }));
  const label = useAnimatedStyle(() => ({ opacity: 1 - m.get() }));
  // The arrow circle sits 6px in from the left; as the button shrinks to 58px it ends up centred (7px).
  const circle = useAnimatedStyle(() => ({ left: interpolate(m.get(), [0, 1], [6, 7]) }));
  // While holding, nudge the arrow forward in a loop so the wait reads as progress.
  const arrow = useAnimatedStyle(() => ({
    transform: [{ translateX: interpolate(spin.get(), [0, 0.5, 1], [0, 3, 0]) * m.get() }],
  }));

  return (
    <View style={styles.signInSlot} onLayout={(e) => setSlotW(e.nativeEvent.layout.width)}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Sign in"
        accessibilityState={{ busy: signingIn, disabled: signingIn }}
        onPress={onPress}
        disabled={signingIn}>
        {({ pressed }) => (
          <Animated.View style={[styles.signIn, bg, pressed && !signingIn && { opacity: 0.9 }]}>
            <Animated.Text style={[styles.signInLabel, label]} numberOfLines={1}>
              Sign in
            </Animated.Text>
            <Animated.View style={[styles.arrowCircle, circle]}>
              <Animated.View style={arrow}>
                <Svg width={16} height={14} viewBox="-2 -2 16 14">
                  <Path d="M 7 0 L 12 5 L 7 10 M 0 5 L 12 5" stroke={PT.white} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </Svg>
              </Animated.View>
            </Animated.View>
          </Animated.View>
        )}
      </Pressable>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Input icons (Figma vectors)                                          */
/* ------------------------------------------------------------------ */

function UserIcon() {
  return (
    <Svg width={18} height={22} viewBox="-2 -2 18 22" style={styles.inputIcon}>
      <Circle cx={7} cy={4.5} r={3.5} stroke={PT.grey} strokeWidth={2} fill="none" />
      <Path d="M 0 18 C 0 13.33 2.33 11 7 11 C 11.67 11 14 13.33 14 18" stroke={PT.grey} strokeWidth={2} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

function LockIcon() {
  return (
    <Svg width={18} height={22} viewBox="-2 -2 18 22" style={styles.inputIcon}>
      <Path
        d="M 1 8 L 13 8 C 13.67 8 14 8.33 14 9 L 14 17 C 14 17.67 13.67 18 13 18 L 1 18 C 0.33 18 0 17.67 0 17 L 0 9 C 0 8.33 0.33 8 1 8 Z M 3 8 L 3 5 C 3 1.67 4.33 0 7 0 C 9.67 0 11 1.67 11 5 L 11 8"
        stroke={PT.grey}
        strokeWidth={2}
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

function EyeIcon() {
  return (
    <Svg width={22} height={14} viewBox="-2 -2 22 14">
      <Path d="M 0 5 C 6 -1.67 12 -1.67 18 5 C 12 11.67 6 11.67 0 5 Z" stroke={PT.grey} strokeWidth={2} strokeLinejoin="round" fill="none" />
      <Circle cx={9} cy={5} r={2.5} fill={PT.grey} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PT.bg },
  content: { flexGrow: 1, paddingHorizontal: 20, alignItems: 'stretch' },
  abs: { position: 'absolute' },
  r: { position: 'absolute' },
  hero: { alignSelf: 'center', borderRadius: 32, borderCurve: 'continuous', overflow: 'hidden' },
  tile: {
    position: 'absolute',
    borderRadius: 22,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(255,255,255,0.92)',
    boxShadow: shadow.tile,
  },
  key: { width: 6, height: 6, borderRadius: 1.2, backgroundColor: 'rgba(255,255,255,0.8)' },
  statsChip: {
    position: 'absolute',
    width: 132,
    height: 34,
    borderRadius: 17,
    backgroundColor: PT.navy,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 14,
    gap: 8,
  },
  statsDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: PT.online },
  statsText: { fontFamily: Inter.medium, fontSize: 12, color: PT.white },
  wordmark: { position: 'absolute', fontFamily: Inter.semibold, fontSize: 28, letterSpacing: -0.56, color: PT.ink },
  welcome: { marginTop: 22, marginHorizontal: 4, gap: 4, marginBottom: 20 },
  h1: { fontFamily: Inter.semibold, fontSize: 28, letterSpacing: -0.56, color: PT.ink },
  sub: { fontFamily: Inter.regular, fontSize: 14, color: PT.grey },
  input: {
    height: 56,
    borderRadius: 28,
    backgroundColor: PT.white,
    boxShadow: shadow.input,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 20,
    paddingRight: 18,
  },
  inputIcon: { marginRight: 12 },
  inputText: { flex: 1, height: '100%', fontFamily: Inter.regular, fontSize: 14, color: PT.ink, paddingVertical: 0 },
  eye: { paddingLeft: 8 },
  options: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 5 },
  rememberRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  remember: { fontFamily: Inter.regular, fontSize: 13, color: PT.navIcon },
  forgot: { fontFamily: Inter.medium, fontSize: 13, color: PT.linkBlue },
  track: { width: 38, height: 22, borderRadius: 11, justifyContent: 'center' },
  knob: { width: 18, height: 18, borderRadius: 9, backgroundColor: PT.white },
  buttonSlot: { marginTop: 30 },
  signInSlot: { alignItems: 'center' },
  signIn: {
    height: 58,
    borderRadius: 29,
    backgroundColor: PT.navy,
    boxShadow: shadow.signIn,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  signInLabel: { fontFamily: Inter.semibold, fontSize: 16, color: PT.white, textAlign: 'center', width: '100%' },
  arrowCircle: {
    position: 'absolute',
    top: 7,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: { fontFamily: Inter.regular, fontSize: 12, color: PT.grey, textAlign: 'center', marginTop: 40 },
});
