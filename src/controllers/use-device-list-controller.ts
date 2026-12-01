import { router, useLocalSearchParams } from 'expo-router';
import { useState, useSyncExternalStore } from 'react';

import { goBack } from '@/controllers/navigation';
import { getCategory, getDevicesByKind, getDevicesVersion, subscribeDevices, type Device } from '@/models/device';
import { findStaff, type Staff } from '@/models/staff';

export type DeviceListRow = { device: Device; assignee: Staff | null };

export type AssignmentFilter = 'all' | 'assigned' | 'unassigned';
const FILTERS: { value: AssignmentFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'assigned', label: 'Assigned' },
  { value: 'unassigned', label: 'Unassigned' },
];

/**
 * CONTROLLER · 01b Device users list (e.g. Laptop)
 * Who holds each device of one type, with a search over staff name, model and asset name and an
 * All / Assigned / Unassigned filter.
 */
export function useDeviceListController() {
  const { type } = useLocalSearchParams<{ type: string }>();
  const category = getCategory(type);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<AssignmentFilter>('all');
  // Re-read when a device is edited, reassigned or deleted (03c).
  useSyncExternalStore(subscribeDevices, getDevicesVersion, getDevicesVersion);

  const rows: DeviceListRow[] = getDevicesByKind(category.id).map((device) => ({
    device,
    assignee: findStaff(device.assigneeId),
  }));

  const q = query.trim().toLowerCase();
  const searched = q
    ? rows.filter(({ device, assignee }) =>
        [assignee?.name ?? 'unassigned', device.model, device.id].some((s) => s.toLowerCase().includes(q)),
      )
    : rows;
  const matches = (f: AssignmentFilter, r: DeviceListRow) =>
    f === 'all' || (f === 'assigned') === (r.device.assigneeId !== null);
  const visible = searched.filter((r) => matches(filter, r));

  // Shown when nothing is left, e.g. "No unassigned laptops." or "No assigned laptop matches “dell”."
  const kind = filter === 'all' ? '' : `${filter} `;
  const emptyText = q
    ? `No ${kind}${category.name.toLowerCase()} matches “${query.trim()}”.`
    : `No ${kind}${category.plural}.`;

  return {
    category,
    query,
    setQuery,
    rows: visible,
    /** Top-right filter menu rows, with counts that follow the search, e.g. "Unassigned · 3 laptops". */
    filters: FILTERS.map((f) => {
      const n = searched.filter((r) => matches(f.value, r)).length;
      return { ...f, detail: `${n} ${n === 1 ? category.name.toLowerCase() : category.plural}` };
    }),
    filter,
    setFilter,
    emptyText,

    back: goBack,
    openDevice: (id: string) => router.push({ pathname: '/device/[id]', params: { id } }),
    /** 01b "Add Laptop" (label follows the type). Opens the Edit Device form blank, type preset. */
    addLabel: `Add ${category.name}`,
    addDevice: () => router.push({ pathname: '/edit-device/[id]', params: { id: 'new', kind: category.id } }),
  };
}
