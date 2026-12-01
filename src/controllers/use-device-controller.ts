import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

import { flash } from '@/controllers/flash';
import { goBack } from '@/controllers/navigation';
import {
  DEVICE_STATUSES,
  getDevice,
  getDeviceFacts,
  isPrinter,
  getDevicesVersion,
  setDeviceStatus,
  subscribeDevices,
  type DeviceStatus,
} from '@/models/device';
import { findStaff } from '@/models/staff';

const TOAST_MS = 2500;

/**
 * CONTROLLER · 03 Device Detail
 * Loads the device and its assignee from the model, changes its status,
 * and handles navigation out of the screen (back, assignee, edit).
 */
export function useDeviceController() {
  const { id } = useLocalSearchParams<{ id: string; via?: string }>();
  // Re-render when any device changes (status chips here, or a save on Edit Device).
  useSyncExternalStore(subscribeDevices, getDevicesVersion, getDevicesVersion);
  const device = getDevice(id);
  const assignee = findStaff(device.assigneeId);

  // "Changes saved" toast after returning from Edit Device; hides after 2.5 s like the Admin toast.
  const [toast, setToast] = useState<string | null>(null);
  useFocusEffect(
    useCallback(() => {
      const m = flash.take();
      if (m) setToast(m);
    }, []),
  );
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), TOAST_MS);
    return () => clearTimeout(t);
  }, [toast]);

  return {
    device,
    /** Serial number … Purchase Date, for the assignment card. */
    facts: getDeviceFacts(device),
    /** Printers show the printer record rows (IP, MAC, login) and their department instead of a person. */
    printer: isPrinter(device),
    toast,
    /** `null` when the device is a spare. */
    assignee,
    statuses: DEVICE_STATUSES,
    status: device.status,
    setStatus: (s: DeviceStatus) => setDeviceStatus(device.id, s),

    back: goBack,
    openAssignee: () => {
      if (assignee) router.push({ pathname: '/staff/[id]', params: { id: assignee.id } });
    },
    /** 03 → 03c: the pencil opens Edit Device, which slides up from the bottom. */
    openEdit: () => router.push({ pathname: '/edit-device/[id]', params: { id: device.id } }),
  };
}
