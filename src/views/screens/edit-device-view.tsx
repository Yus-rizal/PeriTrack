import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import Animated, { FadeIn, FadeOut, interpolateColor, LinearTransition, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spring } from '@/constants/motion';
import { Inter, PT } from '@/constants/peritrack';
import { useEditDeviceController } from '@/controllers/use-edit-device-controller';
import { useEntrance } from '@/hooks/use-entrance';
import { isDeviceKind, type DeviceStatus } from '@/models/device';
import type { StaffStatus } from '@/models/staff';
import { DateField } from '@/views/components/date-field';
import { DeviceIcon } from '@/views/components/device-icon';
import { Dropdown, LeadingTile } from '@/views/components/dropdown';
import { FocusRing } from '@/views/components/focus-ring';
import { GreenOverlay, useGreenPress } from '@/views/components/green-press';
import { CloseIcon, ImageAddIcon, UnassignIcon } from '@/views/components/line-icons';
import { DeptBadge, InitialsAvatar } from '@/views/components/list-parts';
import { BLUE_STOPS, RoundButton, VGradient } from '@/views/components/primitives';

const START = 100;
const STAGGER = 30; // fields fade in from y +16, 30 ms apart (motion-spec §4.4c)

/** Shown after a person's department in the Assigned to list. */
const STAFF_NOTE: Record<StaffStatus, string> = { active: '', 'on-leave': ' · On leave', offboarded: ' · Offboarded' };

/** Save slides down into the Unassign button's place when it goes away (GENTLE). */
const footerLayout = LinearTransition.springify()
  .mass(spring.gentle.mass)
  .stiffness(spring.gentle.stiffness)
  .damping(spring.gentle.damping);

const FOOTER_FADE: [number, string][] = [
  [0, 'rgba(244, 246, 248, 0)'],
  [0.2, PT.bg],
  [1, PT.bg],
];

/** VIEW · 03c Edit Device (03d: the Device type menu). Opened from the pencil on Device Detail, or blank from 01b "Add Laptop". */
export default function EditDeviceView() {
  const c = useEditDeviceController();
  const insets = useSafeAreaInsets();
  const footerBottom = Math.max(insets.bottom, 12) + 4;

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 7 }]}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          {c.title}
        </Text>
        <RoundButton label="Close" onPress={c.close}>
          <CloseIcon />
        </RoundButton>
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.form,
            // Room for the footer: Save (54) + top fade, plus Unassign (50 + 12) while someone is assigned.
            { paddingBottom: footerBottom + 54 + 40 + (c.assignee ? 50 + 12 : 0) },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}>
          <Field index={0} label="Asset name" first>
            {(setFocus) => (
              <FormInput
                value={c.assetName}
                onChangeText={c.setAssetName}
                autoCapitalize="characters"
                accessibilityLabel="Asset name"
                onFocusChange={setFocus}
              />
            )}
          </Field>

          <View style={styles.row}>
            <Field index={1} label="Device type" style={styles.half}>
              {(setFocus) => (
                <Dropdown
                  label="Device type"
                  value={c.kind}
                  onChange={c.setKind}
                  onOpenChange={setFocus}
                  placeholder={c.kind === 'keyboard' ? 'Keyboard' : 'Select'}
                  menuWidth={230}
                  leading={<LeadingTile>{isDeviceKind(c.kind) && <DeviceIcon kind={c.kind} size={18} />}</LeadingTile>}
                  options={c.kinds.map((k) => ({ ...k, leading: <DeviceIcon kind={k.value} size={22} /> }))}
                />
              )}
            </Field>
            <Field index={1} label="Department" style={styles.half}>
              {(setFocus) => (
                <Dropdown
                  label="Department"
                  value={c.department}
                  onChange={c.setDepartment}
                  onOpenChange={setFocus}
                  leading={c.departmentCode ? <DeptBadge code={c.departmentCode} size={28} /> : undefined}
                  // 03f: 240-wide menu lined up with the field's right edge, 273 tall (scrolls; ~5½ rows show).
                  menuWidth={240}
                  menuMaxHeight={273}
                  menuAlign="right"
                  optionGap={4}
                  options={c.departments.map((d) => ({
                    value: d.name,
                    label: d.name,
                    leading: (on: boolean) => <DeptBadge code={d.code} selected={on} />,
                  }))}
                />
              )}
            </Field>
          </View>

          <Field index={2} label="Status">
            {() => <StatusToggle value={c.status} options={c.statuses} onChange={c.setStatus} />}
          </Field>

          <Field index={3} label="Assigned to">
            {(setFocus) => (
              <Dropdown
                label="Assigned to"
                value={c.assignee?.id ?? null}
                onChange={c.setAssigneeId}
                onOpenChange={setFocus}
                placeholder="Unassigned"
                leading={<InitialsAvatar id={c.assignee?.id ?? null} initials={c.assignee?.initials ?? ''} size={30} />}
                trailing={c.assignee ? <Text style={styles.staffId}>{c.assignee.id}</Text> : undefined}
                // 03e (Figma 2026-11-28): full-width menu, 263 tall (~3½ people, then scroll), search, staff grouped
                // under plain department headers. Unassigning lives in the red footer button, not in this menu.
                menuMaxHeight={263}
                menuPadding={8}
                optionHeight={48}
                optionGap={4}
                searchPlaceholder="Search staff name or ID"
                options={c.peopleGroups.flatMap((g) =>
                  g.staff.map((s) => ({
                    value: s.id,
                    label: s.name,
                    detail: `${s.id}${STAFF_NOTE[s.status]}`,
                    keywords: `${s.department} ${s.position} ${s.email}`,
                    section: g.department.toUpperCase(),
                    sectionLeading: <DeptBadge code={g.code} size={20} />,
                    leading: (on: boolean) => <InitialsAvatar id={s.id} initials={s.initials} size={34} selected={on} />,
                  })),
                )}
              />
            )}
          </Field>

          <View style={styles.row}>
            <Field index={4} label="Printer name" style={styles.half}>
              {(setFocus) => (
                <FormInput
                  value={c.serial}
                  onChangeText={c.setSerial}
                  autoCapitalize="characters"
                  accessibilityLabel="Printer name"
                  onFocusChange={setFocus}
                />
              )}
            </Field>
            <Field index={4} label="location" style={styles.half}>
              {(setFocus) => (
                <Dropdown
                  label="Location"
                  variant="sheet"
                  value={c.location}
                  onChange={c.setLocation}
                  onOpenChange={setFocus}
                  options={c.locations.map((l) => ({ value: l, label: l }))}
                />
              )}
            </Field>
          </View>

          <View style={styles.row}>
            <Field index={5} label="Model" style={styles.half}>
              {(setFocus) => (
                <FormInput
                  value={c.assetNumber}
                  onChangeText={c.setAssetNumber}
                  keyboardType="numbers-and-punctuation"
                  accessibilityLabel="Model"
                  onFocusChange={setFocus}
                />
              )}
            </Field>
            <Field index={5} label="MAC Address" style={styles.half}>
              {(setFocus) => (
                <DateField
                  variant="popover"
                  label="MAC Address"
                  value={c.purchasedDate}
                  onChange={c.setPurchasedDate}
                  onOpenChange={setFocus}
                />
              )}
            </Field>
          </View>

          <Field index={6} label="Operating system">
            {(setFocus) => (
              <Dropdown
                label="Operating system"
                variant="sheet"
                value={c.os}
                onChange={c.setOs}
                onOpenChange={setFocus}
                options={c.operatingSystems.map((o) => ({ value: o, label: o }))}
                // 03g: the chosen OS is green.
                selectedTone={{ bg: '#C9FDDC', fg: '#2EC284' }}
              />
            )}
          </Field>

          <Field index={7} label="Remarks">
            {(setFocus) => <RemarksInput value={c.remarks} onChangeText={c.setRemarks} max={c.remarksMax} onFocusChange={setFocus} />}
          </Field>

          <Field index={8} label="Image">
            {() => <ImageInput uri={c.image} onInsert={c.insertImage} onRemove={c.removeImage} />}
          </Field>

          {c.error && (
            <Text style={styles.error} accessibilityLiveRegion="polite">
              {c.error}
            </Text>
          )}

          {!c.isNew && (
            <Pressable
              accessibilityRole="button"
              onPress={c.confirmDelete}
              style={({ pressed }) => [styles.delete, pressed && styles.pressedFade]}>
              <Text style={styles.deleteText}>Delete device</Text>
            </Pressable>
          )}
        </ScrollView>

        {/* Footer on a fade so the form scrolls out underneath it (03c): Unassign (only while assigned), then Save. */}
        <View pointerEvents="box-none" style={[styles.footer, { paddingBottom: footerBottom }]}>
          <VGradient stops={FOOTER_FADE} />
          {c.assignee && (
            <Animated.View entering={FadeIn.duration(150)} exiting={FadeOut.duration(150)}>
              <UnassignButton onPress={c.confirmUnassign} />
            </Animated.View>
          )}
          <Animated.View layout={footerLayout}>
            <SaveButton saving={c.saving} onPress={c.save} />
          </Animated.View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

/**
 * Label + control. Fades in from y +16 (staggered by `index`); the label turns blue while the
 * control is focused or its menu is open (motion-spec §4.4c).
 */
function Field({
  index,
  label,
  first = false,
  style,
  children,
}: {
  index: number;
  label: string;
  first?: boolean;
  style?: StyleProp<ViewStyle>;
  children: (setFocus: (on: boolean) => void) => ReactNode;
}) {
  const [focused, setFocused] = useState(false);
  const entrance = useEntrance({ y: 16, fade: true }, spring.gentle, START + index * STAGGER);
  return (
    <Animated.View style={[entrance, style]}>
      <Text style={[styles.label, first && styles.labelFirst, focused && styles.labelFocused]}>{label}</Text>
      {children(setFocused)}
    </Animated.View>
  );
}

/** White 48-tall input with the animated blue focus ring. */
function FormInput({
  leading,
  onFocusChange,
  ...props
}: TextInputProps & { leading?: ReactNode; onFocusChange?: (on: boolean) => void }) {
  const [focused, setFocused] = useState(false);
  const focus = (on: boolean) => {
    setFocused(on);
    onFocusChange?.(on);
  };
  return (
    <View style={[styles.input, leading ? styles.inputWithLeading : null]}>
      {leading}
      <TextInput
        {...props}
        style={styles.inputText}
        placeholderTextColor={PT.grey}
        selectionColor={PT.gradBottom}
        autoCorrect={false}
        onFocus={() => focus(true)}
        onBlur={() => focus(false)}
      />
      <FocusRing active={focused} />
    </View>
  );
}

/**
 * Device photo under Remarks. Empty: a dashed 120-tall tile, "Insert image" (opens camera / library).
 * Filled: a 4:3 preview with "Replace" and a ✕ to remove it. No Figma frame yet — styled after the form fields.
 */
function ImageInput({ uri, onInsert, onRemove }: { uri: string | null; onInsert: () => void; onRemove: () => void }) {
  if (!uri) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Insert image"
        accessibilityHint="Take a photo or choose one from your library"
        onPress={onInsert}
        style={({ pressed }) => [styles.imageEmpty, pressed && styles.imagePressed]}>
        <View style={styles.imageIconTile}>
          <ImageAddIcon />
        </View>
        <Text style={styles.imageTitle}>Insert image</Text>
        <Text style={styles.imageHint}>Take a photo or choose from your library</Text>
      </Pressable>
    );
  }
  return (
    <View style={styles.imageFilled}>
      <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityLabel="Device photo" />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Remove image"
        onPress={onRemove}
        hitSlop={6}
        style={({ pressed }) => [styles.imageRemove, pressed && styles.pressedFade]}>
        <CloseIcon size={14} color={PT.white} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Replace image"
        onPress={onInsert}
        style={({ pressed }) => [styles.imageReplace, pressed && styles.pressedFade]}>
        <Text style={styles.imageReplaceText}>Replace</Text>
      </Pressable>
    </View>
  );
}

/** 84-tall multi-line remarks with a "22/200" counter in the corner. */
function RemarksInput({
  value,
  onChangeText,
  max,
  onFocusChange,
}: {
  value: string;
  onChangeText: (v: string) => void;
  max: number;
  onFocusChange?: (on: boolean) => void;
}) {
  const [focused, setFocused] = useState(false);
  const focus = (on: boolean) => {
    setFocused(on);
    onFocusChange?.(on);
  };
  return (
    <View style={styles.remarks}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        maxLength={max}
        multiline
        textAlignVertical="top"
        placeholder="Add a note about this device"
        placeholderTextColor={PT.grey}
        selectionColor={PT.gradBottom}
        accessibilityLabel="Remarks"
        style={styles.remarksText}
        onFocus={() => focus(true)}
        onBlur={() => focus(false)}
      />
      <Text style={styles.counter}>
        {value.length}/{max}
      </Text>
      <FocusRing active={focused} />
    </View>
  );
}

/** Save changes: scales to 0.97 with the QUICK spring while pressed; shows a spinner while saving. */
/** 03c footer: 350×50 light-red pill, person-✕ icon + "Unassign · mark as Spare" 15 Semi Bold red. Press 0.97 (QUICK). */
function UnassignButton({ onPress }: { onPress: () => void }) {
  const p = useSharedValue(0);
  const scale = useAnimatedStyle(() => ({ transform: [{ scale: 1 - 0.03 * p.get() }] }));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Unassign and mark as Spare"
      onPress={onPress}
      onPressIn={() => p.set(withSpring(1, spring.quick))}
      onPressOut={() => p.set(withSpring(0, spring.gentle))}>
      <Animated.View style={[styles.unassign, scale]}>
        <UnassignIcon />
        <Text style={styles.unassignText}>Unassign · mark as Spare</Text>
      </Animated.View>
    </Pressable>
  );
}

/** Turns green when tapped and stays green while saving (green-press.tsx). */
function SaveButton({ saving, onPress }: { saving: boolean; onPress: () => void }) {
  const p = useSharedValue(0);
  const green = useGreenPress(saving);
  const scale = useAnimatedStyle(() => ({ transform: [{ scale: 1 - 0.03 * p.get() }] }));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Save changes"
      accessibilityState={{ busy: saving, disabled: saving }}
      disabled={saving}
      onPress={onPress}
      onPressIn={() => {
        p.set(withSpring(1, spring.quick));
        green.onPressIn();
      }}
      onPressOut={() => {
        p.set(withSpring(0, spring.gentle));
        green.onPressOut();
      }}>
      <Animated.View style={[styles.save, scale]}>
        <VGradient stops={BLUE_STOPS} diagonal />
        <GreenOverlay style={green.style} />
        {saving ? <ActivityIndicator color={PT.white} /> : <Text style={styles.saveText}>Save changes</Text>}
      </Animated.View>
    </Pressable>
  );
}

/** Status colours (03c, Figma 2026-11-28): knob background and the chosen label. */
const STATUS_TONES: Record<DeviceStatus, { bg: string; fg: string }> = {
  spare: { bg: '#FFFCA4', fg: '#AEA900' },
  'in-use': { bg: '#C9FDDC', fg: '#2FD653' },
  faulty: { bg: '#FDEAEA', fg: '#E5484D' },
};

/** Spare / In use / Faulty — the knob slides with the QUICK spring and blends to the status colour. */
function StatusToggle({
  value,
  options,
  onChange,
}: {
  value: DeviceStatus;
  options: { key: DeviceStatus; label: string }[];
  onChange: (s: DeviceStatus) => void;
}) {
  const [width, setWidth] = useState(0);
  const knobW = Math.max(0, (width - 8) / options.length);
  const index = Math.max(0, options.findIndex((o) => o.key === value));
  const pos = useSharedValue(index);

  useEffect(() => {
    pos.set(withSpring(index, spring.quick));
  }, [index, pos]);

  // The knob changes colour as it slides: Spare yellow → In use green → Faulty red (03c, Figma 2026-11-28).
  // Build both arrays on the JS thread: the style below runs on the UI thread (worklet), and any function
  // created inside it (e.g. an `.map` callback) gets hoisted out by the React Compiler and crashes there.
  const bgs = options.map((o) => STATUS_TONES[o.key].bg);
  const stops = options.map((_, i) => i);
  const knob = useAnimatedStyle(() => ({
    width: knobW,
    transform: [{ translateX: pos.get() * knobW }],
    backgroundColor: interpolateColor(pos.get(), stops, bgs),
  }));

  return (
    <View style={styles.segment} onLayout={(e) => setWidth(e.nativeEvent.layout.width)} accessibilityRole="radiogroup">
      {width > 0 && <Animated.View style={[styles.knob, knob]} />}
      {options.map((o) => {
        const on = o.key === value;
        return (
          <Pressable
            key={o.key}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.key)}
            style={styles.segmentOption}>
            <Text style={[styles.segmentText, on && [styles.segmentTextOn, { color: STATUS_TONES[o.key].fg }]]}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// Measurements from Figma 03c (normalised: 20 side margins, 350 full width, 171 + 8 + 171 half fields).
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PT.bg },
  flex: { flex: 1 },
  header: { height: 46, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24 },
  title: { position: 'absolute', left: 0, right: 0, textAlign: 'center', fontFamily: Inter.semibold, fontSize: 17, color: PT.ink },
  form: { paddingHorizontal: 20, paddingTop: 2 },
  label: { marginTop: 6, marginBottom: 6, marginLeft: 1, fontFamily: Inter.medium, fontSize: 12, color: PT.grey },
  labelFirst: { marginTop: 0 },
  labelFocused: { color: PT.gradBottom },
  staffId: { fontFamily: Inter.regular, fontSize: 12, color: PT.grey },
  row: { flexDirection: 'row', gap: 8 },
  half: { flex: 1 },
  input: {
    height: 48,
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: PT.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 8,
  },
  inputWithLeading: { paddingLeft: 12 },
  inputText: { flex: 1, height: '100%', paddingVertical: 0, fontFamily: Inter.regular, fontSize: 15, color: PT.ink },
  segment: {
    height: 48,
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: PT.white,
    flexDirection: 'row',
    padding: 4,
  },
  knob: { position: 'absolute', left: 4, top: 4, bottom: 4, borderRadius: 11 },
  segmentOption: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  segmentText: { fontFamily: Inter.medium, fontSize: 14, color: PT.grey },
  segmentTextOn: { fontFamily: Inter.semibold },
  remarks: {
    height: 84,
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: PT.white,
  },
  remarksText: {
    flex: 1,
    paddingTop: 14,
    paddingBottom: 22,
    paddingHorizontal: 14,
    fontFamily: Inter.regular,
    fontSize: 15,
    lineHeight: 19,
    color: PT.ink,
  },
  counter: { position: 'absolute', right: 12, bottom: 10, fontFamily: Inter.regular, fontSize: 11, color: PT.grey },
  error: { marginTop: 12, fontFamily: Inter.medium, fontSize: 13, color: PT.danger },
  imageEmpty: {
    height: 120,
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: PT.white,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: PT.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePressed: { transform: [{ scale: 0.98 }] },
  imageIconTile: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: PT.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageTitle: { marginTop: 8, fontFamily: Inter.semibold, fontSize: 14, color: PT.linkBlue },
  imageHint: { marginTop: 2, fontFamily: Inter.regular, fontSize: 12, color: PT.grey },
  imageFilled: {
    aspectRatio: 4 / 3,
    borderRadius: 14,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: PT.tile,
  },
  imageRemove: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(14, 27, 38, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageReplace: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    height: 32,
    borderRadius: 16,
    paddingHorizontal: 14,
    backgroundColor: PT.white,
    justifyContent: 'center',
    boxShadow: '0 2px 8px rgba(13, 26, 38, 0.12)',
  },
  imageReplaceText: { fontFamily: Inter.semibold, fontSize: 13, color: PT.linkBlue },
  delete: { marginTop: 16, height: 44, alignItems: 'center', justifyContent: 'center' },
  deleteText: { fontFamily: Inter.medium, fontSize: 14, color: PT.red },
  pressedFade: { opacity: 0.6 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 28, paddingHorizontal: 20 },
  unassign: {
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FDEAEA', // Figma 03c btn/unassign
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 12,
  },
  unassignText: { fontFamily: Inter.semibold, fontSize: 15, color: PT.red },
  save: {
    height: 54,
    borderRadius: 27,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: { fontFamily: Inter.semibold, fontSize: 16, color: PT.white },
});
