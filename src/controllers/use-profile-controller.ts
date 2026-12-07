import { router, useLocalSearchParams } from 'expo-router';
import { useSyncExternalStore } from 'react';
import { Alert } from 'react-native';

import { goBack } from '@/controllers/navigation';
import { getDevicesByAssignee, getDevicesVersion, subscribeDevices } from '@/models/device';
import { useRole } from '@/models/session';
import { getStaff } from '@/models/staff';

/**
 * CONTROLLER · 02 Staff Profile and 03b User Device Details
 * Resolves the staff member (`/profile/me` = signed-in user), their devices,
 * and handles the screen's actions.
 */
export function useProfileController() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const staff = getStaff(id);
  const isAdmin = useRole() === 'admin';
  // Re-read when a device is edited, reassigned or deleted (03c).
  useSyncExternalStore(subscribeDevices, getDevicesVersion, getDevicesVersion);

  return {
    staff,
    /** Your own profile while signed in as an admin: shows the ADMIN badge and Add user (moved here from the dashboard). */
    isAdminSelf: isAdmin && staff.id === getStaff('me').id,
    devices: getDevicesByAssignee(staff.id),

    back: goBack,
    openDevice: (deviceId: string) => router.push({ pathname: '/device/[id]', params: { id: deviceId } }),
    showMore: () => Alert.alert(staff.name, `${staff.position} · ${staff.id}\n${staff.email}`),
    confirmOffboarding: () =>
      Alert.alert('Return all devices?', `All devices assigned to ${staff.name} will be marked for return.`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Return all', style: 'destructive' },
      ]),
  };
}
