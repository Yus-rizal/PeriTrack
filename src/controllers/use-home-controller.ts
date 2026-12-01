import { router } from 'expo-router';

import { getCategories, type DeviceKind } from '@/models/device';
import { useRole } from '@/models/session';

/**
 * CONTROLLER · 01 Staff & Devices (and 05 Admin, the same screen for admins)
 * Reads the device model and turns taps into navigation. The view only renders what this returns.
 */
export function useHomeController() {
  const isAdmin = useRole() === 'admin';

  return {
    isAdmin,
    categories: getCategories(),

    openCategory: (type: DeviceKind) => router.push({ pathname: '/devices/[type]', params: { type } }),
    openMyProfile: () => router.push({ pathname: '/profile/[id]', params: { id: 'me' } }),
    openScan: () => router.push('/scan'),
  };
}
