import { Fragment, useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ease, spring } from '@/constants/motion';
import { Inter, PT } from '@/constants/peritrack';
import { FocusRing } from '@/views/components/focus-ring';
import { ChevronDown, SearchIcon, TickIcon } from '@/views/components/line-icons';

export type DropdownOption<T> = {
  value: T;
  label: string;
  /**
   * Drawn before the label. A node is placed in the standard 32px grey tile (03d device icons);
   * a function draws its own badge/avatar and is told whether the row is selected (03e, 03f).
   */
  leading?: ReactNode | ((selected: boolean) => ReactNode);
  /** Small grey text under the label, e.g. "24 staff" or "LOG-0142". */
  detail?: string;
  /** Extra words the search matches on (the label and detail always match). */
  keywords?: string;
  /** Group header shown above the first option of each group, e.g. "LOGISTIC · 4 STAFF". */
  section?: string;
  /** Drawn before the group header, e.g. the department badge (03e). Taken from the group's first option. */
  sectionLeading?: ReactNode;
};

export type DropdownAction = { label: string; icon?: ReactNode; onPress: () => void };

const MENU_PAD = 6;
const GAP = 8; // menus sit 8 below their field (03d/03e/03f)
const EDGE = 16;
const CLOSE_MS = 200; // closes with 0.2s ease-out

/**
 * 03c–03f · dropdown field: a 48-tall white field with an optional leading badge and a chevron.
 * - `variant="menu"`: a floating menu 8px below the field that fades and drops in from y −12 with the
 *   GENTLE spring. Supports search, group headers and a footer action (03e "Unassign · mark as Spare").
 * - `variant="sheet"`: a bottom sheet that springs up (GENTLE) over a scrim (Location, OS).
 * While open the field shows the blue focus ring and the chevron turns 180°; picking an option or tapping
 * outside closes it.
 */
export function Dropdown<T extends string | null>({
  label,
  value,
  options,
  onChange,
  leading,
  trailing,
  placeholder = 'Select',
  variant = 'menu',
  menuWidth,
  menuAlign = 'left',
  menuMaxHeight = 320,
  menuPadding = MENU_PAD,
  optionHeight = 44,
  optionGap = 0,
  searchPlaceholder,
  action,
  selectedTone,
  onOpenChange,
  trigger,
  style,
}: {
  /** Field label, also the sheet title and accessibility name. */
  label: string;
  value: T;
  options: DropdownOption<T>[];
  onChange: (v: T) => void;
  /** Shown before the value in the field (device icon tile, department badge, avatar). */
  leading?: ReactNode;
  /** Shown after the value in the field, e.g. the staff ID. */
  trailing?: ReactNode;
  placeholder?: string;
  variant?: 'menu' | 'sheet';
  /** Menu width; defaults to the field's width. */
  menuWidth?: number;
  /** Line the menu up with the field's left or right edge. */
  menuAlign?: 'left' | 'right';
  menuMaxHeight?: number;
  menuPadding?: number;
  optionHeight?: number;
  optionGap?: number;
  /** Shows a search box with this placeholder that filters the options. */
  searchPlaceholder?: string;
  /** A row under a divider at the end of the list (03e Unassign). */
  action?: DropdownAction;
  /** Colours of the chosen row (background, text + ✓). Defaults to the 03d–03f light blue. */
  selectedTone?: { bg: string; fg: string };
  onOpenChange?: (open: boolean) => void;
  /** Replaces the field with a custom button (e.g. the 01b filter icon); the menu still anchors to it. */
  trigger?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const field = useRef<ComponentRef<typeof View>>(null);
  const { width: winW, height: winH } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [anchor, setAnchor] = useState({ x: 0, y: 0, w: 0, h: 0 });
  const [query, setQuery] = useState('');
  const [keyboardH, setKeyboardH] = useState(0);
  const p = useSharedValue(0);

  useEffect(() => {
    onOpenChange?.(open);
    if (open) {
      p.set(withSpring(1, spring.gentle));
      return;
    }
    p.set(withTiming(0, { duration: CLOSE_MS, easing: ease.out }));
    const t = setTimeout(() => setMounted(false), CLOSE_MS);
    return () => clearTimeout(t);
    // onOpenChange is a callback prop; only react to `open`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, p]);

  // A searchable menu shrinks above the keyboard so the results stay visible while typing.
  useEffect(() => {
    if (!mounted || !searchPlaceholder || variant !== 'menu') return;
    const show = Keyboard.addListener('keyboardDidShow', (e) => setKeyboardH(e.endCoordinates.height));
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboardH(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, [mounted, searchPlaceholder, variant]);

  const show = () => {
    Keyboard.dismiss();
    setQuery('');
    field.current?.measureInWindow((x, y, w, h) => {
      setAnchor({ x, y, w, h });
      setMounted(true);
      setOpen(true);
    });
  };
  const close = () => setOpen(false);
  const pick = (v: T) => {
    onChange(v);
    close();
  };
  const runAction = () => {
    action?.onPress();
    close();
  };

  const selected = options.find((o) => o.value === value);
  const q = query.trim().toLowerCase();
  const shown = q
    ? options.filter((o) => `${o.label} ${o.detail ?? ''} ${o.keywords ?? ''}`.toLowerCase().includes(q))
    : options;

  // Menu placement: under the field (or above it if there's no room), lined up left or right.
  const width = menuWidth ?? anchor.w;
  const sections = new Set(shown.map((o) => o.section).filter(Boolean)).size;
  const contentH =
    menuPadding * 2 +
    (searchPlaceholder ? 40 + 10 : 0) +
    sections * 28 +
    shown.length * optionHeight +
    Math.max(0, shown.length - 1) * optionGap +
    (action ? 9 + 44 : 0);
  const below = anchor.y + anchor.h + GAP;
  const roomBelow = winH - keyboardH - EDGE - below;
  const fitsBelow = roomBelow >= Math.min(contentH, menuMaxHeight) || roomBelow >= 200;
  const menuH = Math.min(menuMaxHeight, contentH, fitsBelow ? roomBelow : anchor.y - GAP - EDGE);
  const top = fitsBelow ? below : anchor.y - GAP - menuH;
  const rawLeft = menuAlign === 'right' ? anchor.x + anchor.w - width : anchor.x;
  const left = Math.max(EDGE, Math.min(rawLeft, winW - EDGE - width));
  const sheetMaxH = winH * 0.6;

  const menuStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, p.get()),
    transform: [{ translateY: (1 - p.get()) * -12 }],
  }));
  const scrimStyle = useAnimatedStyle(() => ({ opacity: Math.min(1, p.get()) }));
  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - p.get()) * sheetMaxH }] }));
  const chevronStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${p.get() * 180}deg` }] }));

  const searchBox = searchPlaceholder ? (
    <View style={[styles.search, variant === 'sheet' && styles.searchSheet]}>
      <SearchIcon size={16} />
      <TextInput
        style={styles.searchInput}
        value={query}
        onChangeText={setQuery}
        placeholder={searchPlaceholder}
        placeholderTextColor={PT.grey}
        autoCorrect={false}
        returnKeyType="search"
        clearButtonMode="while-editing"
        selectionColor={PT.gradBottom}
        accessibilityLabel={searchPlaceholder}
      />
    </View>
  ) : null;

  const list = (
    <View style={{ gap: optionGap }}>
      {shown.map((o, i) => {
        const on = o.value === value;
        const header = o.section && o.section !== shown[i - 1]?.section ? o.section : null;
        const lead = typeof o.leading === 'function' ? o.leading(on) : o.leading;
        return (
          <Fragment key={o.value ?? '__none'}>
            {header &&
              (o.sectionLeading ? (
                <View style={[styles.sectionRow, i > 0 && styles.sectionLater]}>
                  {o.sectionLeading}
                  <Text style={[styles.section, styles.sectionInRow]} accessibilityRole="header">
                    {header}
                  </Text>
                </View>
              ) : (
                <Text style={[styles.section, i > 0 && styles.sectionLater]} accessibilityRole="header">
                  {header}
                </Text>
              ))}
            <Pressable
              accessibilityRole="menuitem"
              accessibilityState={{ selected: on }}
              onPress={() => pick(o.value)}
              style={({ pressed }) => [
                styles.option,
                { height: optionHeight },
                typeof o.leading === 'function' && styles.optionBare,
                on ? [styles.optionOn, selectedTone && { backgroundColor: selectedTone.bg }] : pressed && styles.optionPressed,
              ]}>
              {lead != null &&
                (typeof o.leading === 'function' ? (
                  lead
                ) : (
                  <View style={[styles.optionTile, on && styles.optionTileOn]}>{lead}</View>
                ))}
              <View style={styles.optionMain}>
                <Text
                  style={[styles.optionText, on && styles.optionTextOn, on && selectedTone && { color: selectedTone.fg }]}
                  numberOfLines={1}>
                  {o.label}
                </Text>
                {o.detail && (
                  <Text style={styles.optionDetail} numberOfLines={1}>
                    {o.detail}
                  </Text>
                )}
              </View>
              {on && <TickIcon color={selectedTone?.fg} />}
            </Pressable>
          </Fragment>
        );
      })}
      {shown.length === 0 && <Text style={styles.empty}>No match for “{query.trim()}”.</Text>}
    </View>
  );

  const actionRow = action ? (
    <>
      <View style={styles.divider} />
      <Pressable
        accessibilityRole="menuitem"
        onPress={runAction}
        style={({ pressed }) => [styles.action, pressed && styles.optionPressed]}>
        <View style={styles.actionIcon}>{action.icon}</View>
        <Text style={styles.actionText}>{action.label}</Text>
      </Pressable>
    </>
  ) : null;

  return (
    <>
      <Pressable
        ref={field}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selected?.label ?? placeholder}`}
        accessibilityState={{ expanded: open }}
        onPress={show}
        style={trigger ? style : [styles.field, leading ? styles.fieldWithLeading : null, style]}>
        {trigger ?? (
          <>
            {leading}
            <Text style={[styles.value, !selected && styles.placeholder]} numberOfLines={1}>
              {selected?.label ?? placeholder}
            </Text>
            {trailing}
            <Animated.View style={chevronStyle}>
              <ChevronDown />
            </Animated.View>
            <FocusRing active={open} />
          </>
        )}
      </Pressable>

      <Modal
        visible={mounted}
        transparent
        animationType="none"
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={close}>
        {variant === 'menu' ? (
          <>
            <Pressable style={StyleSheet.absoluteFill} accessibilityLabel="Close menu" onPress={close} />
            <Animated.View
              style={[styles.menu, { top, left, width, maxHeight: menuH, padding: menuPadding }, menuStyle]}>
              {searchBox}
              <ScrollView
                style={styles.menuScroll}
                bounces={false}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag">
                {list}
                {actionRow}
              </ScrollView>
            </Animated.View>
          </>
        ) : (
          <>
            <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, scrimStyle]}>
              <Pressable style={StyleSheet.absoluteFill} accessibilityLabel="Close" onPress={close} />
            </Animated.View>
            <KeyboardAvoidingView behavior="padding" style={styles.sheetKav} pointerEvents="box-none">
              <Animated.View
                style={[
                  styles.sheet,
                  // A searchable sheet keeps its height while filtering so it doesn't jump.
                  searchPlaceholder ? { height: sheetMaxH } : { maxHeight: sheetMaxH },
                  { paddingBottom: Math.max(insets.bottom, 12) + 8 },
                  sheetStyle,
                ]}
                accessibilityViewIsModal>
                <View style={styles.handle} />
                <Text style={styles.sheetTitle} accessibilityRole="header">
                  {label}
                </Text>
                {searchBox}
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  keyboardDismissMode="on-drag"
                  contentContainerStyle={styles.sheetList}>
                  {list}
                  {actionRow}
                </ScrollView>
              </Animated.View>
            </KeyboardAvoidingView>
          </>
        )}
      </Modal>
    </>
  );
}

/** The 28px icon tile used before a dropdown's value (03c Device type). */
export function LeadingTile({ children }: { children: ReactNode }) {
  return <View style={styles.leadingTile}>{children}</View>;
}

const styles = StyleSheet.create({
  field: {
    height: 48,
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: PT.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 14,
    paddingRight: 14,
    gap: 8,
  },
  fieldWithLeading: { paddingLeft: 10 },
  value: { flex: 1, fontFamily: Inter.regular, fontSize: 15, color: PT.ink },
  placeholder: { color: PT.grey },
  leadingTile: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: PT.tile,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menu: {
    position: 'absolute',
    borderRadius: 18,
    borderCurve: 'continuous',
    backgroundColor: PT.white,
    boxShadow: '0 12px 32px rgba(13, 26, 38, 0.16)',
    overflow: 'hidden',
  },
  menuScroll: { flexGrow: 0, flexShrink: 1 },
  scrim: { backgroundColor: 'rgba(14, 27, 38, 0.45)' },
  sheetKav: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: PT.white,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderCurve: 'continuous',
    paddingTop: 10,
  },
  handle: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: PT.handle },
  sheetTitle: {
    marginTop: 17,
    marginBottom: 10,
    marginHorizontal: 24,
    fontFamily: Inter.semibold,
    fontSize: 20,
    color: PT.ink,
  },
  sheetList: { paddingHorizontal: 18 },
  // 03e search: 40 tall, r 12, page grey, 13 Regular placeholder.
  search: {
    height: 40,
    borderRadius: 12,
    borderCurve: 'continuous',
    backgroundColor: PT.bg,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 12,
    paddingRight: 10,
    gap: 8,
    marginBottom: 10,
  },
  searchSheet: { marginHorizontal: 18 },
  searchInput: { flex: 1, height: '100%', paddingVertical: 0, fontFamily: Inter.regular, fontSize: 13, color: PT.ink },
  // 03e group header: "LOGISTIC", 10 Semi Bold, tracking 0.6 (optionally after a 20px department badge).
  section: {
    marginLeft: 6,
    marginBottom: 6,
    fontFamily: Inter.semibold,
    fontSize: 10,
    lineHeight: 12,
    letterSpacing: 0.6,
    color: PT.grey,
  },
  sectionLater: { marginTop: 10 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginLeft: 6, marginBottom: 6 },
  sectionInRow: { marginLeft: 0, marginBottom: 0 },
  option: {
    borderRadius: 12,
    borderCurve: 'continuous',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 8,
    paddingRight: 12,
    gap: 12,
  },
  optionBare: { gap: 10 },
  optionOn: { backgroundColor: PT.blueSoft },
  optionPressed: { backgroundColor: PT.soft },
  optionTile: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: PT.tile,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionTileOn: { backgroundColor: PT.white },
  optionMain: { flex: 1, gap: 2 },
  optionText: { fontFamily: Inter.medium, fontSize: 14, color: PT.ink },
  optionTextOn: { fontFamily: Inter.semibold, color: PT.gradBottom },
  optionDetail: { fontFamily: Inter.regular, fontSize: 11, color: PT.grey },
  divider: { height: 1, marginTop: 8, marginHorizontal: 8, backgroundColor: PT.tile },
  action: {
    marginTop: 4,
    height: 44,
    borderRadius: 12,
    borderCurve: 'continuous',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    gap: 18,
  },
  actionIcon: { width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  actionText: { fontFamily: Inter.medium, fontSize: 14, color: PT.red },
  empty: { paddingVertical: 16, textAlign: 'center', fontFamily: Inter.regular, fontSize: 14, color: PT.grey },
});
