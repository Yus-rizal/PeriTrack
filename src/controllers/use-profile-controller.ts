import { router, useLocalSearchParams } from 'expo-router';
import { useSyncExternalStore } from 'react';
import { Alert } from 'react-native';

import { goBack } from '@/controllers/navigation';
import { getDevicesByAssignee, getDevicesVersion, subscribeDevices } from '@/models/device';
import { getStaff } from '@/models/staff';

/**
 * CONTROLLER · 02 Staff Profile and 03b User Device Details
 * Resolves the staff member (`/profile/me` = signed-in user), their devices,
 * and handles the screen's actions.
 */
export function useProfileController() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const staff = getStaff(id);
  // Re-read when a device is edited, reassigned or deleted (03c).
  useSyncExternalStore(subscribeDevices, getDevicesVersion, getDevicesVersion);

  return {
    staff,
    devices: getDevicesByAssignee(staff.id),

    back: goBack,
    openDevice: (deviceId: string) => router.push({ pathname: '/device/[id]', params: { id: deviceId } }),
    showMore: () => Alert.alert(staff.name, `${staff.position} · ${staff.id}\n${staff.email}`),
    confirmOffboarding: () =>
      Alert.alert('Start offboarding?', `All devices assigned to ${staff.name} will be marked for return.`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Start offboarding', style: 'destructive' },
      ]),
  };
}
