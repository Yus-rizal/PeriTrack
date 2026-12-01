import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Keyboard, Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ease, spring } from '@/constants/motion';
import { Inter, PT } from '@/constants/peritrack';
import { FocusRing } from '@/views/components/focus-ring';
import { CalendarIcon, ChevronDown, ChevronRight } from '@/views/components/line-icons';
import { BLUE_STOPS, VGradient } from '@/views/components/primitives';

/** Layout transition for the field and anything below it, so content slides when the calendar opens. */
export const gentleLayout = LinearTransition.springify()
  .mass(spring.gentle.mass)
  .stiffness(spring.gentle.stiffness)
  .damping(spring.gentle.damping);

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']; // Monday first (en-GB / MY)
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const YEARS_PER_PAGE = 12; // year picker: 4 × 3 grid
const pageStart = (year: number) => Math.floor(year / YEARS_PER_PAGE) * YEARS_PER_PAGE;

// Floating calendar (popover): same placement rules as the 03d–03f dropdown menus.
const GAP = 8;
const EDGE = 16;
const POPOVER_H = 372; // tallest month (6 weeks) + "Today"; used to decide above / below
const CLOSE_MS = 200;

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/** "26 Nov 2026" — the format staff `joined` and device `purchased` dates use. */
export const shortDate = (d: Date) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/** The days of one month laid out Monday-first in weeks; `null` pads the first and last week. */
function monthGrid(year: number, month: number): (Date | null)[][] {
  const lead = (new Date(year, month, 1).getDay() + 6) % 7; // Sun=0 → Mon-first offset
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array<null>(lead).fill(null),
    ...Array.from({ length: days }, (_, i) => new Date(year, month, i + 1)),
  ];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
}

/**
 * Date field with a calendar. Tapping the field shows the focus ring and opens the calendar; picking a
 * day closes it. Tapping the month title switches to a 12-year grid (‹ › page 12 years); picking a year
 * returns to that month in that year. No Figma frame yet — styled after the 03c–03f dropdowns.
 *
 * - `variant="inline"` (Add user sheet): 36-tall grey field; the calendar fades in below it and the content
 *   underneath slides down with the GENTLE spring.
 * - `variant="popover"` (Edit Device · Purchase date): 48-tall white field with a leading calendar icon; the
 *   calendar floats over the screen like the 03f menu (fades + drops in from y −12, GENTLE), full form width,
 *   below the field or above it if there's no room. Tap outside to close.
 */
export function DateField({
  label,
  value,
  onChange,
  variant = 'inline',
  placeholder = 'Select date',
  onOpenChange,
}: {
  label: string;
  value: Date | null;
  onChange: (d: Date) => void;
  variant?: 'inline' | 'popover';
  placeholder?: string;
  onOpenChange?: (open: boolean) => void;
}) {
  const field = useRef<ComponentRef<typeof View>>(null);
  const { width: winW, height: winH } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false); // popover stays mounted while it animates out
  const [anchor, setAnchor] = useState({ x: 0, y: 0, w: 0, h: 0 });
  const p = useSharedValue(0);
  const popover = variant === 'popover';

  useEffect(() => {
    onOpenChange?.(open);
    if (!popover) return;
    if (open) {
      p.set(withSpring(1, spring.gentle));
      return;
    }
    p.set(withTiming(0, { duration: CLOSE_MS, easing: ease.out }));
    const t = setTimeout(() => setMounted(false), CLOSE_MS);
    return () => clearTimeout(t);
    // onOpenChange is a callback prop; only react to `open`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, popover, p]);

  const toggle = () => {
    Keyboard.dismiss();
    if (open) return setOpen(false);
    if (!popover) return setOpen(true);
    field.current?.measureInWindow((x, y, w, h) => {
      setAnchor({ x, y, w, h });
      setMounted(true);
      setOpen(true);
    });
  };
  const pick = (d: Date) => {
    onChange(d);
    setOpen(false);
  };

  // Popover placement: the form's full width, under the field (or above it if there's no room).
  const width = Math.min(winW - EDGE * 2, 360);
  const left = Math.max(EDGE, (winW - width) / 2);
  const below = anchor.y + anchor.h + GAP;
  const fitsBelow = below + POPOVER_H <= winH - Math.max(insets.bottom, EDGE);
  const top = fitsBelow ? below : Math.max(insets.top + GAP, anchor.y - GAP - POPOVER_H);
  const popoverStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, p.get()),
    transform: [{ translateY: (1 - p.get()) * (fitsBelow ? -12 : 12) }],
  }));

  const text = value ? shortDate(value) : placeholder;
  const iconColor = open ? PT.gradBottom : PT.grey;

  return (
    <Animated.View layout={popover ? undefined : gentleLayout}>
      <Pressable
        ref={field}
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${value ? shortDate(value) : 'not set'}`}
        accessibilityHint="Opens a calendar"
        accessibilityState={{ expanded: open }}
        onPress={toggle}
        style={popover ? styles.fieldPopover : styles.fieldInline}>
        {popover && <CalendarIcon size={18} color={iconColor} />}
        <Text style={[styles.value, !value && styles.placeholder]} numberOfLines={1}>
          {text}
        </Text>
        {!popover && <CalendarIcon size={18} color={iconColor} />}
        <FocusRing active={open} />
      </Pressable>

      {!popover && open && (
        <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(150)} style={styles.inlineCard}>
          <Calendar value={value} onPick={pick} surface="grey" />
        </Animated.View>
      )}

      {popover && (
        <Modal
          visible={mounted}
          transparent
          animationType="none"
          statusBarTranslucent
          navigationBarTranslucent
          onRequestClose={() => setOpen(false)}>
          <Pressable
            style={StyleSheet.absoluteFill}
            accessibilityLabel="Close calendar"
            onPress={() => setOpen(false)}
          />
          <Animated.View style={[styles.popoverCard, { top, left, width }, popoverStyle]} accessibilityViewIsModal>
            <Calendar value={value} onPick={pick} surface="white" />
          </Animated.View>
        </Modal>
      )}
    </Animated.View>
  );
}

/**
 * The calendar itself: month view with ‹ ›, tap the title for the year grid. Shared by both variants.
 * `surface` is the card colour it sits on, so the ‹ › buttons contrast with it.
 */
function Calendar({
  value,
  onPick,
  surface,
}: {
  value: Date | null;
  onPick: (d: Date) => void;
  surface: 'grey' | 'white';
}) {
  const today = new Date();
  const start = value ?? today;
  const [view, setView] = useState({ year: start.getFullYear(), month: start.getMonth() });
  /** 'days' = month grid; 'years' = year picker (tap the month title). */
  const [mode, setMode] = useState<'days' | 'years'>('days');
  const [yearPage, setYearPage] = useState(pageStart(start.getFullYear()));

  const step = (delta: number) => {
    if (mode === 'years') {
      setYearPage((pg) => pg + delta * YEARS_PER_PAGE);
      return;
    }
    setView(({ year, month }) => {
      const d = new Date(year, month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  };
  const toggleYears = () => {
    if (mode === 'days') setYearPage(pageStart(view.year));
    setMode(mode === 'days' ? 'years' : 'days');
  };
  const pickYear = (year: number) => {
    setView((v) => ({ ...v, year }));
    setMode('days');
  };
  const years = Array.from({ length: YEARS_PER_PAGE }, (_, i) => yearPage + i);
  const arrowBg = { backgroundColor: surface === 'grey' ? PT.white : PT.bg };

  return (
    <>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={mode === 'days' ? `${MONTHS[view.month]} ${view.year}, choose year` : 'Back to days'}
          accessibilityState={{ expanded: mode === 'years' }}
          accessibilityLiveRegion="polite"
          onPress={toggleYears}
          hitSlop={6}
          style={styles.title}>
          <Text style={styles.month}>
            {mode === 'days' ? `${MONTHS[view.month]} ${view.year}` : `${years[0]} – ${years[years.length - 1]}`}
          </Text>
          <View style={mode === 'years' && styles.flipY}>
            <ChevronDown size={16} color={PT.ink} />
          </View>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={mode === 'days' ? 'Previous month' : 'Previous years'}
          onPress={() => step(-1)}
          hitSlop={6}
          style={({ pressed }) => [styles.arrow, arrowBg, pressed && styles.arrowPressed]}>
          <View style={styles.flip}>
            <ChevronRight size={16} color={PT.ink} />
          </View>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={mode === 'days' ? 'Next month' : 'Next years'}
          onPress={() => step(1)}
          hitSlop={6}
          style={({ pressed }) => [styles.arrow, arrowBg, pressed && styles.arrowPressed]}>
          <ChevronRight size={16} color={PT.ink} />
        </Pressable>
      </View>

      {mode === 'years' ? (
        <Animated.View key={`y${yearPage}`} entering={FadeIn.duration(180)} style={styles.yearGrid}>
          {years.map((y) => {
            const selected = y === view.year;
            const isThisYear = y === today.getFullYear();
            return (
              <Pressable
                key={y}
                accessibilityRole="button"
                accessibilityLabel={String(y)}
                accessibilityState={{ selected }}
                onPress={() => pickYear(y)}
                style={styles.yearCell}>
                {({ pressed }) => (
                  <View
                    style={[
                      styles.yearPill,
                      isThisYear && !selected && styles.today,
                      pressed && !selected && styles.dayPressed,
                    ]}>
                    {selected && <VGradient stops={BLUE_STOPS} diagonal />}
                    <Text style={[styles.dayText, isThisYear && styles.todayText, selected && styles.selectedText]}>
                      {y}
                    </Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </Animated.View>
      ) : (
        <>
          <View style={styles.row}>
            {WEEKDAYS.map((w) => (
              <Text key={w} style={styles.weekday}>
                {w}
              </Text>
            ))}
          </View>

          <Animated.View key={`${view.year}-${view.month}`} entering={FadeIn.duration(180)}>
            {monthGrid(view.year, view.month).map((week, i) => (
              <View key={i} style={styles.row}>
                {week.map((d, j) => {
                  if (!d) return <View key={j} style={styles.cell} />;
                  const selected = !!value && sameDay(d, value);
                  const isToday = sameDay(d, today);
                  return (
                    <Pressable
                      key={j}
                      accessibilityRole="button"
                      accessibilityLabel={d.toLocaleDateString('en-GB', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                      accessibilityState={{ selected }}
                      onPress={() => onPick(d)}
                      style={styles.cell}>
                      {({ pressed }) => (
                        <View
                          style={[
                            styles.day,
                            isToday && !selected && styles.today,
                            pressed && !selected && styles.dayPressed,
                          ]}>
                          {selected && <VGradient stops={BLUE_STOPS} diagonal />}
                          <Text style={[styles.dayText, isToday && styles.todayText, selected && styles.selectedText]}>
                            {d.getDate()}
                          </Text>
                        </View>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </Animated.View>
        </>
      )}

      {!(value && sameDay(value, today)) && (
        <Pressable accessibilityRole="button" onPress={() => onPick(today)} style={styles.todayBtn} hitSlop={4}>
          <Text style={styles.todayBtnText}>Today</Text>
        </Pressable>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  // inline: matches the Add user sheet fields (342×36, r 14, #F4F6F8, 15 Regular inset 14).
  fieldInline: {
    height: 36,
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: PT.bg,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  // popover: matches the Edit Device inputs (48 tall, r 14, white, leading icon inset 12).
  fieldPopover: {
    height: 48,
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: PT.white,
    paddingLeft: 12,
    paddingRight: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  value: { flex: 1, fontFamily: Inter.regular, fontSize: 15, color: PT.ink },
  placeholder: { color: PT.grey },
  inlineCard: {
    marginTop: 8,
    borderRadius: 18,
    borderCurve: 'continuous',
    backgroundColor: PT.bg,
    padding: 10,
  },
  // Same card as the 03f floating menu: white, r 18, soft shadow.
  popoverCard: {
    position: 'absolute',
    borderRadius: 18,
    borderCurve: 'continuous',
    backgroundColor: PT.white,
    boxShadow: '0 12px 32px rgba(13, 26, 38, 0.16)',
    padding: 10,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 6, marginBottom: 6 },
  title: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'stretch' },
  month: { fontFamily: Inter.semibold, fontSize: 15, color: PT.ink },
  flipY: { transform: [{ rotate: '180deg' }] },
  arrow: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowPressed: { transform: [{ scale: 0.92 }] },
  flip: { transform: [{ scaleX: -1 }] },
  row: { flexDirection: 'row' },
  weekday: {
    flex: 1,
    textAlign: 'center',
    paddingVertical: 6,
    fontFamily: Inter.semibold,
    fontSize: 11,
    color: PT.grey,
  },
  cell: { flex: 1, height: 38, alignItems: 'center', justifyContent: 'center' },
  day: {
    width: 34,
    height: 34,
    borderRadius: 17,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  yearGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingVertical: 4 },
  yearCell: { width: '25%', height: 48, alignItems: 'center', justifyContent: 'center' },
  yearPill: {
    width: 68,
    height: 36,
    borderRadius: 18,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayPressed: { backgroundColor: PT.tile },
  today: { backgroundColor: PT.blueSoft },
  dayText: { fontFamily: Inter.medium, fontSize: 14, color: PT.ink },
  todayText: { fontFamily: Inter.semibold, color: PT.linkBlue },
  selectedText: { fontFamily: Inter.semibold, color: PT.white },
  todayBtn: { alignSelf: 'center', marginTop: 4, paddingHorizontal: 14, height: 30, justifyContent: 'center' },
  todayBtnText: { fontFamily: Inter.semibold, fontSize: 13, color: PT.linkBlue },
});
