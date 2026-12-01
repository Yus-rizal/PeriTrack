import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useEffectEvent, useState } from 'react';
import { Alert, BackHandler, Platform } from 'react-native';

import { flash } from '@/controllers/flash';
import { goBack } from '@/controllers/navigation';
import {
  addDevice,
  DEVICE_STATUSES,
  deleteDevice,
  formatShortDate,
  getCategories,
  getDevice,
  getCategory,
  getLocations,
  isDeviceKind,
  isPrinter,
  newDeviceDraft,
  OPERATING_SYSTEMS,
  parseShortDate,
  REMARKS_MAX,
  updateDevice,
  type Device,
  type DeviceStatus,
} from '@/models/device';
import { findStaff, getAllStaff, getDepartments } from '@/models/staff';

const SAVE_DELAY_MS = 600;

/**
 * CONTROLLER · 03c Edit Device (+ 03d Device type menu), also used to add a device.
 * Holds the form, the dropdown options and the save / delete / close actions.
 * `/edit-device/new?kind=laptop` opens it blank as "Add laptop" (01b "Add Laptop").
 */
export function useEditDeviceController() {
  const { id, kind: kindParam } = useLocalSearchParams<{ id: string; kind?: string }>();
  const isNew = id === 'new';
  // Read once: the form edits a copy, nothing changes until Save.
  const [original] = useState<Device>(() =>
    isNew ? newDeviceDraft(kindParam && isDeviceKind(kindParam) ? kindParam : 'laptop') : getDevice(id),
  );

  const [assetName, setAssetName] = useState(original.id);
  const [kind, setKind] = useState(original.kind);
  const [department, setDepartment] = useState(
    () => original.department ?? findStaff(original.assigneeId)?.department ?? '',
  );
  const [status, setStatus] = useState<DeviceStatus>(original.status);
  const [assigneeId, setAssigneeId] = useState<string | null>(original.assigneeId);
  const [serial, setSerial] = useState(original.serial);
  const [location, setLocation] = useState(original.location);
  const [assetNumber, setAssetNumber] = useState(original.assetNumber ?? '');
  const [purchased, setPurchased] = useState(original.purchased ?? original.since);
  const [os, setOs] = useState(original.os ?? '');
  const [remarks, setRemarks] = useState(original.remarks ?? '');
  const [image, setImage] = useState<string | null>(original.image ?? null);
  // Printer-only fields (shown when Device type is Printer).
  const [model, setModel] = useState(original.model);
  const [ipAddress, setIpAddress] = useState(original.ipAddress ?? '');
  const [macAddress, setMacAddress] = useState(original.macAddress ?? '');
  const [username, setUsername] = useState(original.username ?? '');
  const [password, setPassword] = useState(original.password ?? '');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const departments = getDepartments();
  // 03e: every department, in the same order as the Department menu (03f) — the device's department first, then
  // company order — each with its badge code. Departments with nobody in them are left out.
  const allStaff = getAllStaff();
  const peopleGroups = [...departments]
    .sort((a, b) => Number(b.name === department) - Number(a.name === department))
    .map((d) => ({ department: d.name, code: d.code, staff: allStaff.filter((s) => s.department === d.name) }))
    .filter((g) => g.staff.length > 0);

  const locations = getLocations();
  if (location && !locations.includes(location)) locations.unshift(location);

  const form = {
    id: assetName,
    kind,
    department: department || undefined,
    status,
    assigneeId,
    serial,
    location,
    assetNumber,
    purchased,
    os: os || undefined,
    remarks,
    image: image ?? undefined,
    model,
    ipAddress: ipAddress || undefined,
    macAddress: macAddress || undefined,
    username: username || undefined,
    password: password || undefined,
  };
  const dirty =
    form.id !== original.id ||
    kind !== original.kind ||
    department !== (original.department ?? findStaff(original.assigneeId)?.department ?? '') ||
    status !== original.status ||
    assigneeId !== original.assigneeId ||
    serial !== original.serial ||
    location !== original.location ||
    assetNumber !== (original.assetNumber ?? '') ||
    purchased !== (original.purchased ?? original.since) ||
    os !== (original.os ?? '') ||
    remarks !== (original.remarks ?? '') ||
    image !== (original.image ?? null) ||
    model !== original.model ||
    ipAddress !== (original.ipAddress ?? '') ||
    macAddress !== (original.macAddress ?? '') ||
    username !== (original.username ?? '') ||
    password !== (original.password ?? '');

  const save = async () => {
    if (saving) return;
    setSaving(true);
    // Stand-in for the save request's round trip, so the button's spinner is visible.
    await new Promise((resolve) => setTimeout(resolve, SAVE_DELAY_MS));
    const result = isNew ? addDevice(form) : updateDevice(original.id, form);
    setSaving(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    // Adding goes back to the device list, where the new row appears; editing shows a toast on Device Detail.
    if (!isNew) flash.set('Changes saved');
    goBack();
  };

  /** ✕: close straight away, or ask first if anything was changed. */
  const close = () => {
    if (!dirty) return goBack();
    Alert.alert(
      isNew ? 'Discard new device?' : 'Discard changes?',
      isNew ? "This device won't be added." : 'Your edits to this device will be lost.',
      [
        { text: 'Keep editing', style: 'cancel' },
        { text: 'Discard', style: 'destructive', onPress: goBack },
      ],
    );
  };

  // Android back button / gesture behaves like ✕.
  const onHardwareBack = useEffectEvent(() => {
    close();
    return true;
  });
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => onHardwareBack());
    return () => sub.remove();
  }, []);

  const confirmDelete = () =>
    Alert.alert('Delete device?', `${original.id} will be removed from PeriTrack. This can't be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteDevice(original.id);
          // Device Detail underneath no longer has a device to show, so go all the way Home.
          router.dismissTo('/');
        },
      },
    ]);

  /** Opens the camera or the photo library; a 4:3 crop, compressed, replaces any current image. */
  const pick = async (source: 'camera' | 'library') => {
    const options: ImagePicker.ImagePickerOptions = {
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    };
    if (source === 'camera') {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        setError('Allow camera access in Settings to take a photo.');
        return;
      }
    }
    const result =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync(options);
    if (result.canceled || !result.assets[0]) return;
    setError(null);
    setImage(result.assets[0].uri);
  };

  /** "Insert image" / "Replace": ask where the photo comes from (web has no action sheet, so it goes straight to files). */
  const insertImage = () => {
    if (Platform.OS === 'web') return void pick('library');
    Alert.alert(image ? 'Replace image' : 'Insert image', undefined, [
      { text: 'Take photo', onPress: () => void pick('camera') },
      { text: 'Choose from library', onPress: () => void pick('library') },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const unassign = () => {
    setError(null);
    setAssigneeId(null);
    setStatus('spare');
  };

  // Clear the error as soon as the user changes something.
  const edit =
    <T>(set: (v: T) => void) =>
    (v: T) => {
      setError(null);
      set(v);
    };

  return {
    isNew,
    /** "Edit device", or "Add laptop" when adding. */
    title: isNew ? `Add ${getCategory(original.kind).name.toLowerCase()}` : 'Edit device',
    assetName,
    setAssetName: edit(setAssetName),
    kind,
    setKind: edit(setKind),
    /** Printers swap Asset name / Assigned to / OS / Asset number / Purchase date for the printer fields. */
    isPrinter: isPrinter({ kind }),
    kinds: getCategories().map((c) => ({ value: c.id, label: c.name })),
    status,
    setStatus: edit(setStatus),
    statuses: DEVICE_STATUSES,
    assignee: findStaff(assigneeId),
    setAssigneeId: edit(setAssigneeId),
    department,
    setDepartment: edit(setDepartment),
    /** Badge code of the chosen department, e.g. "LG". */
    departmentCode: departments.find((d) => d.name === department)?.code ?? null,
    /** 03f: the chosen department first, then the rest in company order. */
    departments: [...departments].sort((a, b) => Number(b.name === department) - Number(a.name === department)),
    /** 03e: every user in the company, grouped by department, the device's department first. */
    peopleGroups,
    /** 03c footer "Unassign · mark as Spare": asks first, since it's one tap from Save. */
    confirmUnassign: () => {
      const name = findStaff(assigneeId)?.name;
      Alert.alert(name ? `Unassign from ${name}?` : 'Unassign this device?', 'It will be marked as Spare when you save.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Unassign', style: 'destructive', onPress: unassign },
      ]);
    },
    serial,
    setSerial: edit(setSerial),
    location,
    setLocation: edit(setLocation),
    locations,
    assetNumber,
    setAssetNumber: edit(setAssetNumber),
    /** Purchase date for the calendar; `null` if the stored text isn't a "28 Sep 2014" date. */
    purchasedDate: parseShortDate(purchased),
    setPurchasedDate: (d: Date) => edit(setPurchased)(formatShortDate(d)),
    os,
    setOs: edit(setOs),
    /** 03g list; a device's older value (e.g. "macOS") stays at the end so it still shows and can be kept. */
    operatingSystems: os && !OPERATING_SYSTEMS.includes(os) ? [...OPERATING_SYSTEMS, os] : OPERATING_SYSTEMS,
    remarks,
    setRemarks: edit(setRemarks),
    remarksMax: REMARKS_MAX,
    model,
    setModel: edit(setModel),
    ipAddress,
    setIpAddress: edit(setIpAddress),
    macAddress,
    setMacAddress: edit(setMacAddress),
    username,
    setUsername: edit(setUsername),
    password,
    setPassword: edit(setPassword),
    image,
    insertImage,
    removeImage: () => {
      setError(null);
      setImage(null);
    },
    error,
    saving,

    save,
    confirmDelete,
    close,
  };
}
