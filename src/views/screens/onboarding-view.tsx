import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  interpolateColor,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FloatingHero } from '@/views/components/floating-hero';
import { ScanGlyph, VGradient } from '@/views/components/primitives';
import { spring } from '@/constants/motion';
import { useOnboardingController } from '@/controllers/use-onboarding-controller';
import { Inter, PT, shadow } from '@/constants/peritrack';

/** How far Next moves up on page 3 (Figma: button y 740 on page 2 → 711 on page 3). */
const TERMS_SHIFT = 29;

const BG: [number, string][] = [
  [0, '#E3EDF7'],
  [0.55, '#F5F7FA'],
  [1, '#F7FAFC'],
];
/** VIEW · Onboarding 1 Track / 2 Scan / 3 Assign — one swipeable pager (motion-spec §4.0). */
export default function OnboardingView() {
  const c = useOnboardingController();
  const { page, pageCount } = c;
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const x = useSharedValue(0);

  const onScroll = useAnimatedScrollHandler((e) => {
    x.set(e.contentOffset.x);
  });

  // Headline + subtitle cross-fade (GENTLE) as soon as a swipe passes the halfway point,
  // rather than waiting for the page to settle. `textPage` springs between page indexes.
  const textPage = useSharedValue(0);
  useAnimatedReaction(
    () => Math.round(x.get() / width),
    (p, prev) => {
      if (prev !== null && p !== prev) textPage.set(withSpring(p, spring.gentle));
    },
    [width],
  );

  const goTo = (p: number) => {
    textPage.set(withSpring(p, spring.gentle));
    scrollRef.current?.scrollTo({ x: p * width, animated: true });
    c.setPage(p); // programmatic scrolls don't always fire onMomentumScrollEnd (iOS)
  };
  const onSettle = (e: NativeSyntheticEvent<NativeScrollEvent>) => c.setPage(Math.round(e.nativeEvent.contentOffset.x / width));
  const skipHidden = c.isLastPage;

  // Skip belongs to pages 1–2; it fades out as page 3 slides in.
  const skipStyle = useAnimatedStyle(() => ({
    opacity: interpolate(x.get(), [width, width * 2], [1, 0], Extrapolation.CLAMP),
  }));
  // Page 3: Next moves up 29px to make room for the terms line, which fades in below it.
  const nextStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(x.get(), [width, width * 2], [0, -TERMS_SHIFT], Extrapolation.CLAMP) }],
  }));
  const termsStyle = useAnimatedStyle(() => ({
    opacity: interpolate(x.get(), [width * 1.5, width * 2], [0, 1], Extrapolation.CLAMP),
  }));

  const text = { page, x, textPage, width };

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <VGradient stops={BG} />

      <Animated.ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        onMomentumScrollEnd={onSettle}
        scrollEventThrottle={16}>
        <Page width={width} top={insets.top} bottom={insets.bottom}>
          <Headline
            index={0}
            {...text}
            title={'Every device,\naccounted for'}
            body={'See every monitor, laptop and dock across\nevery floor — all in one place.'}
          />
          <View style={styles.heroArea}>
            <FloatingHero
              source={require('@/assets/images/onboarding/track.png')}
              art={{ width: 350, height: 261 }}
              floor={{ width: 240, height: 22, top: 236, blur: 8 }}
              active={page === 0}
            />
          </View>
          <View style={{ height: 156 }} />
        </Page>

        <Page width={width} top={insets.top} bottom={insets.bottom}>
          <Headline
            index={1}
            {...text}
            title={'Scan a tag.\nThat’s it.'}
            body={'Point your camera at any asset label to check\nin, assign or report a fault in seconds.'}
          />
          <View style={styles.heroArea}>
            <FloatingHero
              source={require('@/assets/images/onboarding/scan.png')}
              art={{ width: 280, height: 280 }}
              floor={{ width: 220, height: 22, top: 288, blur: 8 }}
              active={page === 1}
            />
          </View>
          <View style={{ height: 156 }} />
        </Page>

        <Page width={width} top={insets.top} bottom={insets.bottom}>
          <View style={[styles.heroArea, styles.heroAreaTop]}>
            <FloatingHero
              source={require('@/assets/images/onboarding/assign.png')}
              art={{ width: 340, height: 262 }}
              floor={{ width: 290, height: 24, top: 216, blur: 6 }}
              active={page === 2}
            />
          </View>
          <Headline
            index={2}
            {...text}
            title={'Know who has what.\nAlways.'}
            body={'Assignments, warranties and returns tracked\nfrom a staff member’s first day to their last.'}
          />
          <View style={{ height: 210 }} />
        </Page>
      </Animated.ScrollView>

      {/* Fixed header: logo + Skip */}
      <View pointerEvents="box-none" style={[styles.header, { top: insets.top + 14 }]}>
        <View style={styles.logo} accessibilityRole="header" accessibilityLabel="PeriTrack">
          <View style={styles.mark}>
            <ScanGlyph size={12} color={PT.white} weight={1.6} />
          </View>
          <Text style={styles.logoText}>PeriTrack</Text>
        </View>
        <Animated.View pointerEvents={skipHidden ? 'none' : 'auto'} style={[styles.skip, skipStyle]}>
          <Pressable accessibilityRole="button" onPress={() => goTo(c.lastPage)} hitSlop={12}>
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        </Animated.View>
      </View>

      {/* Fixed footer on every page: dots + Next. Page 3 adds the terms line and Next opens Login. */}
      <View pointerEvents="box-none" style={[styles.footer, { bottom: Math.max(insets.bottom, 12) + 36 }]}>
        <View style={styles.dots}>
          {Array.from({ length: pageCount }, (_, i) => (
            <PageDot key={i} index={i} x={x} width={width} />
          ))}
        </View>
        <Animated.View style={[styles.nextSlot, nextStyle]}>
          <Pressable
            accessibilityRole="button"
            accessibilityHint={c.isLastPage ? 'Opens sign in' : undefined}
            onPress={() => (c.isLastPage ? c.openLogin() : goTo(c.nextPage))}
            style={({ pressed }) => [styles.cta, pressed && styles.pressed]}>
            <Text style={styles.ctaLabel}>Next</Text>
          </Pressable>
        </Animated.View>
        <Animated.View
          pointerEvents="none"
          style={[styles.termsWrap, termsStyle]}
          accessibilityElementsHidden={!c.isLastPage}
          importantForAccessibility={c.isLastPage ? 'auto' : 'no-hide-descendants'}>
          <Text style={styles.terms}>
            By continuing you agree to the <Text style={styles.termsLink}>IT asset{'\n'}usage policy</Text> and{' '}
            <Text style={styles.termsLink}>privacy notice</Text>.
          </Text>
        </Animated.View>
      </View>
    </View>
  );
}

function Page({ width, top, bottom, children }: { width: number; top: number; bottom: number; children: ReactNode }) {
  return <View style={[styles.page, { width, paddingTop: top + 58, paddingBottom: Math.max(bottom, 12) + 20 }]}>{children}</View>;
}

/**
 * Page text stays still on screen while its page slides (translateX cancels the scroll),
 * and cross-fades with the neighbouring page's text instead (motion-spec §4.0).
 */
function Headline({
  index,
  page,
  x,
  textPage,
  width,
  title,
  body,
}: {
  index: number;
  page: number;
  x: SharedValue<number>;
  textPage: SharedValue<number>;
  width: number;
  title: string;
  body: string;
}) {
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(textPage.get(), [index - 1, index, index + 1], [0, 1, 0], Extrapolation.CLAMP),
    transform: [{ translateX: x.get() - index * width }],
  }));
  const visible = page === index;
  return (
    <Animated.View
      style={[styles.headline, style]}
      accessibilityElementsHidden={!visible}
      importantForAccessibility={visible ? 'auto' : 'no-hide-descendants'}>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      <Text style={styles.body}>{body}</Text>
    </Animated.View>
  );
}

/** Active dot is a 22px pill, inactive dots are 8px; width and colour follow the scroll. */
function PageDot({ index, x, width }: { index: number; x: SharedValue<number>; width: number }) {
  const style = useAnimatedStyle(() => {
    const p = x.get() / width;
    const a = interpolate(p, [index - 1, index, index + 1], [0, 1, 0], Extrapolation.CLAMP);
    return {
      width: 8 + 14 * a,
      backgroundColor: interpolateColor(a, [0, 1], [PT.toggleOff, PT.navy]),
    };
  });
  return <Animated.View style={[styles.dot, style]} />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F5F7FA' },
  page: { flex: 1, paddingHorizontal: 20 },
  header: { position: 'absolute', left: 0, right: 0, height: 24, alignItems: 'center', justifyContent: 'center' },
  logo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  mark: {
    width: 22,
    height: 22,
    borderRadius: 7,
    backgroundColor: PT.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: { fontFamily: Inter.semibold, fontSize: 17, color: PT.ink },
  skip: { position: 'absolute', right: 37 },
  skipText: { fontFamily: Inter.medium, fontSize: 15, color: PT.grey },
  headline: { gap: 12, paddingHorizontal: 10, marginTop: 30 },
  title: { fontFamily: Inter.semibold, fontSize: 30, lineHeight: 36, color: PT.ink, textAlign: 'center' },
  body: { fontFamily: Inter.regular, fontSize: 15, lineHeight: 22, color: PT.navIcon, textAlign: 'center' },
  heroArea: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  // Page 3: the map sits lower under the logo (Figma image top y 171).
  heroAreaTop: { paddingTop: 30 },
  footer: { position: 'absolute', left: 20, right: 20, gap: 40, alignItems: 'center' },
  dots: { flexDirection: 'row', gap: 6, height: 8 },
  dot: { height: 8, borderRadius: 4 },
  cta: {
    alignSelf: 'stretch',
    height: 56,
    borderRadius: 28,
    backgroundColor: PT.navy,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: shadow.cta,
  },
  ctaLabel: { fontFamily: Inter.semibold, fontSize: 16, color: PT.white },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  nextSlot: { alignSelf: 'stretch' },
  // Terms sit 11px under the raised Next button, i.e. their bottom is 16px below the footer's.
  termsWrap: { position: 'absolute', left: 0, right: 0, bottom: -16 },
  terms: { fontFamily: Inter.regular, fontSize: 12, lineHeight: 17, color: PT.grey, textAlign: 'center' },
  termsLink: { color: PT.ink, textDecorationLine: 'underline' },
});
