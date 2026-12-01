import { useEffect, useState } from 'react';
import {
  BackHandler,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
  type KeyboardTypeOptions,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ease, spring } from '@/constants/motion';
import { Inter, PT, shadow } from '@/constants/peritrack';
import type { useAddUserController } from '@/controllers/use-add-user-controller';
import type { UserRole } from '@/models/staff';
import { DateField, gentleLayout } from '@/views/components/date-field';
import { Dropdown } from '@/views/components/dropdown';
import { DeptBadge } from '@/views/components/list-parts';
import { BLUE_STOPS, VGradient } from '@/views/components/primitives';

type Controller = ReturnType<typeof useAddUserController>;

/**
 * 05a · Admin (Add user) — bottom sheet over the Admin screen (motion-spec §4.6).
 * Open: sheet springs up (GENTLE), scrim fades in over 250 ms.
 * Close (Cancel / scrim / back): sheet slides down 300 ms ease-out, scrim fades.
 */
export function AddUserSheet({ c }: { c: Controller }) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const y = useSharedValue(height);
  const scrim = useSharedValue(0);

  useEffect(() => {
    if (c.open) {
      y.set(withSpring(0, spring.gentle));
      scrim.set(withTiming(1, { duration: 250 }));
    } else {
      y.set(withTiming(height, { duration: 300, easing: ease.out }));
      scrim.set(withTiming(0, { duration: 300, easing: ease.out }));
    }
  }, [c.open, height, y, scrim]);

  // Android back button closes the sheet instead of leaving the screen.
  useEffect(() => {
    if (!c.open) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      c.closeSheet();
      return true;
    });
    return () => sub.remove();
  }, [c]);

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: y.get() }],
  }));
  const scrimStyle = useAnimatedStyle(() => ({ opacity: scrim.get() }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={c.open ? 'auto' : 'none'}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, scrimStyle]}>
        <Pressable style={StyleSheet.absoluteFill} accessibilityLabel="Close" onPress={c.closeSheet} />
      </Animated.View>

      <KeyboardAvoidingView behavior="padding" style={styles.kav} pointerEvents="box-none">
        <Animated.View
          style={[styles.sheet, { maxHeight: height - insets.top - 8 }, sheetStyle]}
          accessibilityViewIsModal>
          <View style={styles.handle} />
          {/* The form is taller than small phones once the keyboard is up, so the sheet caps its height and scrolls. */}
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={{
              paddingBottom: Math.max(insets.bottom, 8),
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            bounces={false}>
            <Text style={styles.title} accessibilityRole="header">
              Add user
            </Text>
            <Field
              first
              label="Employee ID"
              value={c.employeeId}
              onChangeText={c.setEmployeeId}
              placeholder="e.g. FIN-0245"
              autoCapitalize="characters"
            />
            <Field
              label="Full name"
              value={c.name}
              onChangeText={c.setName}
              placeholder="e.g. Aiman Hakim"
              autoCapitalize="words"
            />
            <Text style={styles.label}>Date</Text>
            <DateField label="Date" value={c.joined} onChange={c.setJoined} />
            {/* Everything below the Date field slides down with the calendar. */}
            <Animated.View layout={gentleLayout}>
              <Field
                label="Email"
                value={c.email}
                onChangeText={c.setEmail}
                placeholder="name@company.com"
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <Text style={styles.label}>Department</Text>
              <Dropdown
                label="Department"
                value={c.department || null}
                onChange={(d) => c.setDepartment(d ?? '')}
                placeholder="Select department"
                leading={c.departmentCode ? <DeptBadge code={c.departmentCode} size={22} /> : undefined}
                optionGap={4}
                options={c.departments.map((d) => ({
                  value: d.name,
                  label: d.name,
                  leading: (on: boolean) => <DeptBadge code={d.code} selected={on} />,
                }))}
                style={styles.dropdown}
              />

              <Text style={styles.label}>Role</Text>
              <RoleToggle value={c.role} options={c.roles} onChange={c.setRole} />

              {c.error && <Text style={styles.error}>{c.error}</Text>}

              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: !c.canSubmit }}
                disabled={!c.canSubmit}
                onPress={c.submit}
                style={({ pressed }) => [styles.confirm, !c.canSubmit && styles.disabled, pressed && styles.pressed]}>
                <VGradient stops={BLUE_STOPS} diagonal />
                <Text style={styles.confirmText}>Add user</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={c.closeSheet} style={styles.cancel} hitSlop={6}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
            </Animated.View>
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}

function Field({
  first = false,
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  autoCapitalize,
}: {
  first?: boolean;
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'words' | 'characters';
}) {
  return (
    <>
      <Text style={[styles.label, first && styles.firstLabel]}>{label}</Text>
      <TextInput
        style={styles.field}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={PT.grey}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
        accessibilityLabel={label}
        selectionColor={PT.blue}
      />
    </>
  );
}

/** Staff / Admin / Intern segmented control — the white knob slides with the QUICK spring. */
function RoleToggle({
  value,
  options,
  onChange,
}: {
  value: UserRole;
  options: { value: UserRole; label: string }[];
  onChange: (r: UserRole) => void;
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

// Measurements from Figma 05a · Admin (Add user), 2026-11-26: compact 36px fields, 12 label→field, 12 field→next label.
const styles = StyleSheet.create({
  scrim: { backgroundColor: 'rgba(14, 27, 38, 0.45)' },
  kav: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: PT.white,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderCurve: 'continuous',
    paddingTop: 10,
  },
  scroll: { flexGrow: 0, paddingHorizontal: 24 },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: PT.handle,
  },
  title: {
    marginTop: 17,
    fontFamily: Inter.semibold,
    fontSize: 22,
    color: PT.ink,
  },
  label: {
    marginTop: 12,
    marginBottom: 12,
    fontFamily: Inter.medium,
    fontSize: 12,
    color: PT.grey,
  },
  firstLabel: { marginTop: 13 },
  field: {
    height: 36,
    borderRadius: 14,
    backgroundColor: PT.bg,
    paddingHorizontal: 14,
    paddingVertical: 0,
    fontFamily: Inter.regular,
    fontSize: 15,
    color: PT.ink,
  },
  // Dropdown restyled to the sheet's compact field; the menu is the 03f department list.
  dropdown: { height: 36, backgroundColor: PT.bg },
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
  error: {
    marginTop: 12,
    fontFamily: Inter.medium,
    fontSize: 13,
    color: PT.danger,
  },
  confirm: {
    marginTop: 17,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmText: { fontFamily: Inter.semibold, fontSize: 16, color: PT.white },
  disabled: { opacity: 0.5 },
  pressed: { transform: [{ scale: 0.98 }] },
  cancel: { height: 44, alignItems: 'center', justifyContent: 'center' },
  cancelText: { fontFamily: Inter.medium, fontSize: 15, color: PT.grey },
});
