import { router } from 'expo-router';

import { getCategories, type DeviceKind } from '@/models/device';
import { getStaff } from '@/models/staff';

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export type WeekDay = { key: string; day: string; date: number; isToday: boolean };

/** "Good Morning" before 12:00, "Good Afternoon" before 18:00, then "Good Evening". */
function greetingFor(now: Date): string {
  const h = now.getHours();
  if (h < 12) return 'Good Morning';
  if (h < 18) return 'Good Afternoon';
  return 'Good Evening';
}

/** Monday → Sunday of the week containing `now`, for the summary card's day chips. */
function weekOf(now: Date): WeekDay[] {
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  return DAY_NAMES.map((day, i) => {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    return { key: d.toDateString(), day, date: d.getDate(), isToday: d.toDateString() === now.toDateString() };
  });
}

/**
 * CONTROLLER · 01 Staff & Devices (Dashboard), the same for staff and admins (Add user lives on the admin's profile)
 * Reads the device and staff models and turns taps into navigation. The view only renders what this returns.
 */
export function useHomeController() {
  const me = getStaff('me');
  const now = new Date();

  return {
    greeting: greetingFor(now),
    firstName: me.name.split(/\s+/)[0],
    userName: me.name,
    initials: me.initials,
    week: weekOf(now),
    categories: getCategories(),

    openCategory: (type: DeviceKind) => router.push({ pathname: '/devices/[type]', params: { type } }),
    /** The summary card (avatar + name) opens your profile; the nav's right slot is now Stock. */
    openMyProfile: () => router.push({ pathname: '/profile/[id]', params: { id: 'me' } }),
    // Home and Stock switch like tabs (motion-spec §2), so neither stacks on the other.
    openStock: () => router.replace('/stock'),
    openScan: () => router.push('/scan'),
  };
}
