/**
 * MODEL · Devices
 * Data shapes, sample records and the business rules about devices.
 * No React, no UI: views and controllers read devices only through this file.
 */

export type DeviceKind = 'monitor' | 'desktop' | 'laptop' | 'tablet' | 'wyse' | 'printer' | 'projector' | 'docking';

export type DeviceStatus = 'spare' | 'in-use' | 'faulty';

/** A card on the home grid: one device type with its stock counts. */
export type DeviceCategory = {
  id: DeviceKind;
  name: string;
  /** Used in "15 laptops". */
  plural: string;
  inUse: number;
  spare?: number;
  repair?: number;
};

/** One physical, tagged device. `id` is its asset name, e.g. "MYPKNLT0142". */
export type Device = {
  id: string;
  kind: DeviceKind | 'keyboard';
  model: string;
  /** Short description shown in the Device Detail chip, e.g. '27" 4K Monitor'. */
  chip: string;
  status: DeviceStatus;
  serial: string;
  location: string;
  /** `null` = spare, not assigned to anyone. */
  assigneeId: string | null;
  since: string;
  /** Department that owns the device, e.g. "Logistic". */
  department?: string;
  /** Finance asset number, e.g. "3000002178-48". */
  assetNumber?: string;
  /** e.g. "28 Sep 2014". */
  purchased?: string;
  os?: string;
  remarks?: string;
  /** Photo of the device (local file URI from the picker until there is a backend). */
  image?: string;
  // Printer-only details (shared network printers), e.g. "10.117.160.12" / "34:9F:7B:D3:AB:5E".
  ipAddress?: string;
  macAddress?: string;
  /** Printer admin login. Kept in memory only until there is a backend; Device Detail hides the password until tapped. */
  username?: string;
  password?: string;
};

/** Printers get their own fields on Device Detail and Edit Device (printer name, IP, MAC, admin login). */
export const isPrinter = (d: { kind: string }) => d.kind === 'printer';

/** Fields the Edit Device form (03c) can change. */
export type DeviceEdit = Pick<
  Device,
  | 'id'
  | 'kind'
  | 'department'
  | 'status'
  | 'assigneeId'
  | 'serial'
  | 'location'
  | 'assetNumber'
  | 'purchased'
  | 'os'
  | 'remarks'
  | 'image'
  | 'model'
  | 'ipAddress'
  | 'macAddress'
  | 'username'
  | 'password'
>;

/** Operating system menu (03g, Figma 2026-11-28), in this order, plus "None" for devices without an OS (printers, docks, monitors). */
export const OPERATING_SYSTEMS = [
  'Windows 11',
  'Windows 10',
  'Windows 8 / 8.1',
  'Windows 7',
  'Windows Vista',
  'Windows XP',
  'iOS',
  'None',
];
export const REMARKS_MAX = 200;

export const DEVICE_STATUSES: { key: DeviceStatus; label: string }[] = [
  { key: 'spare', label: 'Spare' },
  { key: 'in-use', label: 'In use' },
  { key: 'faulty', label: 'Faulty' },
];

// Cards in the order of the Figma dashboards (01c / admin Dashboard, 2026-12-07); counts are sample values.
// Toner moved to Stock (models/stock.ts); its card was replaced by Projector.
const CATEGORIES: DeviceCategory[] = [
  { id: 'laptop', name: 'Laptop', plural: 'laptops', inUse: 12, spare: 3 },
  { id: 'monitor', name: 'Monitor', plural: 'monitors', inUse: 15, spare: 3 },
  { id: 'desktop', name: 'Desktop', plural: 'desktops', inUse: 8, spare: 1 },
  { id: 'tablet', name: 'Tablet', plural: 'tablets', inUse: 5, spare: 1 },
  { id: 'wyse', name: 'Wyse', plural: 'Wyse terminals', inUse: 7 },
  { id: 'printer', name: 'Printer', plural: 'printers', inUse: 3, repair: 1 },
  { id: 'projector', name: 'Projector', plural: 'projectors', inUse: 4, spare: 1 },
  { id: 'docking', name: 'Docking', plural: 'docks', inUse: 10, spare: 1 },
];

// Sample records. Names, models and asset names follow the Figma frames
// (01b Laptop Users, 02 User Profile, 03 Device Detail, 04 Scan); the rest are stand-ins.
const DEVICES: Device[] = [
  // Laptops (01b · Laptop Users)
  { id: 'MYPKNLTDB9M4M3', kind: 'laptop', model: 'Lenovo ThinkPad T14', chip: '14" Laptop', status: 'in-use', serial: 'PF-3Z8', location: 'Block A Logistic', assigneeId: 'LOG-0142', since: '14 Mar 2025' },
  // Rest of the Logistic team (03e Assigned to), so every sample user holds a laptop.
  { id: 'MYPKNLT0145', kind: 'laptop', model: 'Dell Latitude 5440', chip: '14" Laptop', status: 'in-use', serial: 'DL-5L6', location: 'Block A Logistic', assigneeId: 'LOG-0118', since: '6 Jun 2022' },
  { id: 'MYPKNLT0151', kind: 'laptop', model: 'Lenovo ThinkPad T14', chip: '14" Laptop', status: 'in-use', serial: 'PF-4C3', location: 'Block A Logistic', assigneeId: 'LOG-0127', since: '19 Sep 2023' },
  { id: 'MYPKNLT0156', kind: 'laptop', model: 'HP EliteBook 840', chip: '14" Laptop', status: 'in-use', serial: 'HP-8D1', location: 'Block A Logistic', assigneeId: 'LOG-0133', since: '2 Jan 2024' },
  { id: 'MYPKNLT0118', kind: 'laptop', model: 'Dell Latitude 5440', chip: '14" Laptop', status: 'in-use', serial: 'DL-5K1', location: 'Floor 3 Finance', assigneeId: 'FIN-0174', since: '6 Jan 2025' },
  { id: 'MYPKNLT0121', kind: 'laptop', model: 'Lenovo ThinkPad T14', chip: '14" Laptop', status: 'in-use', serial: 'PF-4A2', location: 'Floor 2 HR', assigneeId: 'HR-0045', since: '20 Feb 2025' },
  { id: 'MYPKNLT0127', kind: 'laptop', model: 'Dell Latitude 5440', chip: '14" Laptop', status: 'in-use', serial: 'DL-5K7', location: 'Floor 4 IT', assigneeId: 'IT-0063', since: '2 Dec 2024' },
  { id: 'MYPKNLT0133', kind: 'laptop', model: 'HP EliteBook 840', chip: '14" Laptop', status: 'in-use', serial: 'HP-8C3', location: 'Floor 1 Marketing', assigneeId: 'MKT-0090', since: '11 Apr 2025' },
  { id: 'MYPKNLT0139', kind: 'laptop', model: 'Lenovo ThinkPad T14', chip: '14" Laptop', status: 'spare', serial: 'PF-4B9', location: 'IT Store', assigneeId: null, since: '1 May 2025' },
  { id: 'MYPKNLT0124', kind: 'laptop', model: 'HP EliteBook 840', chip: '14" Laptop', status: 'in-use', serial: 'HP-8A4', location: 'Floor 1 Sales', assigneeId: 'SAL-0031', since: '9 Sep 2024' },
  { id: 'MYPKNLT0142', kind: 'laptop', model: 'Dell Latitude 5440', chip: '14" Laptop', status: 'in-use', serial: 'DL-5L2', location: 'Floor 3 Finance', assigneeId: 'FIN-0231', since: '14 Mar 2025' },
  // Monitors (03 · Device Detail shows Lisa's UltraSharp)
  { id: 'MYPKNMN0188', kind: 'monitor', model: 'Dell UltraSharp 27"', chip: '27" 4K Monitor', status: 'in-use', serial: 'CN-0X9', location: 'Block A Logistic', assigneeId: 'LOG-0142', since: '14 Mar 2025', department: 'Logistic', assetNumber: '3000002178-48', purchased: '28 Sep 2014', os: 'Windows 11', remarks: 'Still in good condition' },
  { id: 'MYPKNMN0231', kind: 'monitor', model: 'Dell UltraSharp 27"', chip: '27" 4K Monitor', status: 'in-use', serial: 'CN-1F4', location: 'Floor 3 Finance', assigneeId: 'FIN-0231', since: '14 Mar 2025' },
  { id: 'MYPKNMN0240', kind: 'monitor', model: 'Dell P2422H', chip: '24" Monitor', status: 'spare', serial: 'CN-2B7', location: 'IT Store', assigneeId: null, since: '3 Jun 2025' },
  // Other types
  { id: 'MYPKNDT0031', kind: 'desktop', model: 'Dell OptiPlex 7010', chip: 'Desktop', status: 'in-use', serial: 'DT-4K2', location: 'Floor 2 HR', assigneeId: 'HR-0045', since: '14 Mar 2025' },
  { id: 'MYPKNTB0012', kind: 'tablet', model: 'iPad 10th gen', chip: 'Tablet', status: 'in-use', serial: 'DMP-77', location: 'Floor 1 Sales', assigneeId: 'SAL-0031', since: '18 Jul 2025' },
  { id: 'MYPKNWY0058', kind: 'wyse', model: 'Dell Wyse 5070', chip: 'Thin client', status: 'in-use', serial: 'WY-5C1', location: 'Floor 4 IT', assigneeId: 'IT-0063', since: '14 Mar 2025' },
  // Printers: PKNP4226 follows the example printer record (Canon, HR, room 117).
  { id: 'PKNP4226', kind: 'printer', model: 'Canon iR-ADV C3830', chip: 'Printer', status: 'in-use', serial: '2HX02608', location: '117', assigneeId: null, since: '14 Mar 2025', department: 'HR', ipAddress: '10.117.160.12', macAddress: '34:9F:7B:D3:AB:5E', username: 'Administrator', password: 'changeme' },
  { id: 'MYPKNPR0007', kind: 'printer', model: 'HP LaserJet M404', chip: 'Printer', status: 'faulty', serial: 'VNB-3R', location: 'Floor 3 Finance', assigneeId: null, since: '14 Mar 2025' },
  { id: 'MYPKNDK0077', kind: 'docking', model: 'Dell WD19S Dock', chip: 'Docking station', status: 'in-use', serial: 'WD-19S', location: 'Floor 3 Finance', assigneeId: 'FIN-0231', since: '2 Apr 2025' },
  { id: 'MYPKNDK0081', kind: 'docking', model: 'Dell WD19S Dock', chip: 'Docking station', status: 'in-use', serial: 'WD-19T', location: 'Block A Logistic', assigneeId: 'LOG-0142', since: '14 Mar 2025' },
  // Projectors (stand-ins): meeting rooms and one spare in the IT store.
  { id: 'MYPKNPJ0004', kind: 'projector', model: 'Epson EB-X51', chip: 'Projector', status: 'in-use', serial: 'EPX-51A', location: 'Floor 2 HR', assigneeId: 'HR-0045', since: '12 Aug 2025' },
  { id: 'MYPKNPJ0007', kind: 'projector', model: 'Epson EB-X51', chip: 'Projector', status: 'in-use', serial: 'EPX-51D', location: 'Floor 1 Sales', assigneeId: 'SAL-0031', since: '5 Feb 2026' },
  { id: 'MYPKNPJ0009', kind: 'projector', model: 'BenQ MW560', chip: 'Projector', status: 'spare', serial: 'BQ-560K', location: 'IT Store', assigneeId: null, since: '20 Oct 2026' },
  // Scan Asset Tag frame: label MYPKNTCHR022V3 → "Logitech MX Keys · Matched"
  { id: 'MYPKNTCHR022V3', kind: 'keyboard', model: 'Logitech MX Keys', chip: 'Keyboard', status: 'in-use', serial: 'LGT-087', location: 'Block A Logistic', assigneeId: 'LOG-0142', since: '14 Mar 2025' },
];

export function getCategories(): DeviceCategory[] {
  return CATEGORIES;
}

export function getCategory(kind: string | undefined): DeviceCategory {
  return CATEGORIES.find((c) => c.id === kind) ?? CATEGORIES[0];
}

export function isDeviceKind(kind: string): kind is DeviceKind {
  return CATEGORIES.some((c) => c.id === kind);
}

/** Unknown ids fall back to the first device so a detail screen always has data. */
export function getDevice(id: string | undefined): Device {
  const key = (id && renamed.get(id)) || id;
  return DEVICES.find((d) => d.id === key) ?? DEVICES[0];
}

/** Old asset name → new one, so a screen opened before a rename still finds its device. */
const renamed = new Map<string, string>();

export function getDevicesByKind(kind: DeviceKind): Device[] {
  return DEVICES.filter((d) => d.kind === kind);
}

export function getDevicesByAssignee(staffId: string): Device[] {
  return DEVICES.filter((d) => d.assigneeId === staffId);
}

// Change signal so screens re-read devices after an edit (in memory until there is a backend).
let version = 0;
const listeners = new Set<() => void>();
function emit() {
  version++;
  listeners.forEach((l) => l());
}
export function subscribeDevices(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
export function getDevicesVersion() {
  return version;
}

/** Changes a device's status. */
export function setDeviceStatus(id: string, status: DeviceStatus): void {
  const d = DEVICES.find((x) => x.id === id);
  if (d) {
    d.status = status;
    emit();
  }
}

const MONTHS: Record<string, string> = {
  Jan: 'January',
  Feb: 'February',
  Mar: 'March',
  Apr: 'April',
  May: 'May',
  Jun: 'June',
  Jul: 'July',
  Aug: 'August',
  Sep: 'September',
  Oct: 'October',
  Nov: 'November',
  Dec: 'December',
};

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "28 Sep 2014" → a Date (local midnight). Returns `null` for anything else. */
export function parseShortDate(text: string | undefined): Date | null {
  const m = /^(\d{1,2}) ([A-Za-z]{3})[a-z]* (\d{4})$/.exec((text ?? '').trim());
  if (!m) return null;
  const month = SHORT_MONTHS.findIndex((s) => s.toLowerCase() === m[2].toLowerCase());
  if (month < 0) return null;
  const d = new Date(Number(m[3]), month, Number(m[1]));
  return d.getMonth() === month ? d : null; // rejects 31 Feb etc.
}

/** A Date → "28 Sep 2014", the format `purchased` and `since` use. */
export function formatShortDate(d: Date): string {
  return `${d.getDate()} ${SHORT_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** "28 Sep 2014" → "28 September 2014" (Device Detail card). Anything else is returned unchanged. */
export function longDate(date: string): string {
  return date.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/, (m) => MONTHS[m]);
}

export type DeviceFact = { label: string; value: string; /** Hidden until tapped (printer password). */ secret?: boolean };

/** The rows on the Device Detail assignment card (03), in Figma order. Missing values show "—". */
export function getDeviceFacts(d: Device): DeviceFact[] {
  const or = (v: string | undefined) => (v && v.trim()) || '—';
  if (isPrinter(d)) {
    // Same order as the printer record example.
    return [
      { label: 'Printer name', value: d.id },
      { label: 'Location', value: or(d.location) },
      { label: 'Department', value: or(d.department) },
      { label: 'IP Address', value: or(d.ipAddress) },
      { label: 'Serial Number', value: or(d.serial) },
      { label: 'MAC Address', value: or(d.macAddress) },
      { label: 'Username', value: or(d.username) },
      { label: 'Password', value: or(d.password), secret: !!d.password },
    ];
  }
  return [
    { label: 'Serial number', value: or(d.serial) },
    { label: 'Location', value: or(d.location) },
    { label: 'Asset name', value: d.id },
    { label: 'Operating System', value: or(d.os) },
    { label: 'Asset Number', value: or(d.assetNumber) },
    { label: 'Remarks', value: or(d.remarks) },
    { label: 'Purchase Date', value: d.purchased ? longDate(d.purchased) : '—' },
  ];
}

/** Every location already used by a device, for the Location dropdown. */
export function getLocations(): string[] {
  return [...new Set(DEVICES.map((d) => d.location))].sort();
}

export type UpdateDeviceResult = { ok: true; id: string } | { ok: false; error: string };

/** Rules shared by Add and Edit. `originalId` is null when adding. Returns the cleaned asset name or an error. */
function validate(edit: DeviceEdit, originalId: string | null): UpdateDeviceResult {
  const id = edit.id.trim().toUpperCase();
  const printer = isPrinter(edit);
  if (!id) return { ok: false, error: printer ? 'Enter a printer name.' : 'Enter an asset name.' };
  if (id !== originalId && DEVICES.some((x) => x.id === id)) return { ok: false, error: `${id} is already used by another device.` };
  if (!edit.serial.trim()) return { ok: false, error: 'Enter a serial number.' };
  const ip = edit.ipAddress?.trim();
  if (printer && ip && !isIPv4(ip)) return { ok: false, error: 'Enter an IP address like 10.117.160.12.' };
  const mac = edit.macAddress?.trim();
  if (printer && mac && !MAC_RE.test(mac)) return { ok: false, error: 'Enter a MAC address like 34:9F:7B:D3:AB:5E.' };
  if ((edit.remarks ?? '').length > REMARKS_MAX) return { ok: false, error: `Remarks can be up to ${REMARKS_MAX} characters.` };
  return { ok: true, id };
}

const MAC_RE = /^[0-9A-Fa-f]{2}([:-][0-9A-Fa-f]{2}){5}$/;

function isIPv4(s: string): boolean {
  const parts = s.split('.');
  return parts.length === 4 && parts.every((p) => /^\d{1,3}$/.test(p) && Number(p) <= 255);
}

/**
 * Cleans the free-text fields. A device with nobody on it can't be "in use" — except a printer,
 * which is shared by its department rather than assigned to one person.
 */
function clean(edit: DeviceEdit, id: string) {
  const printer = isPrinter(edit);
  return {
    ...edit,
    id,
    model: edit.model?.trim(),
    ipAddress: edit.ipAddress?.trim(),
    macAddress: edit.macAddress?.trim().toUpperCase().replace(/-/g, ':'),
    username: edit.username?.trim(),
    serial: edit.serial.trim(),
    location: edit.location.trim(),
    assetNumber: edit.assetNumber?.trim(),
    purchased: edit.purchased?.trim(),
    remarks: edit.remarks?.trim(),
    status: !printer && edit.assigneeId === null && edit.status === 'in-use' ? ('spare' as const) : edit.status,
  };
}

/** A blank form for "Add Laptop" etc. (01b): spare, nobody on it, bought today. */
export function newDeviceDraft(kind: DeviceKind): Device {
  const today = formatShortDate(new Date());
  return { id: '', kind, model: '', chip: '', status: 'spare', serial: '', location: '', assigneeId: null, since: today, purchased: today };
}

/** Saves the Add device form (01b "Add Laptop"). Also bumps the type's stock count on the home card. */
export function addDevice(edit: DeviceEdit): UpdateDeviceResult {
  const v = validate(edit, null);
  if (!v.ok) return v;
  const fields = clean(edit, v.id);
  const category = CATEGORIES.find((c) => c.id === fields.kind);
  DEVICES.push({
    ...fields,
    // Only printers have a Model field on the form; otherwise the type name stands in (Device Detail title / chip).
    model: fields.model || (category?.name ?? 'Device'),
    chip: category?.name ?? 'Device',
    since: formatShortDate(new Date()),
  });
  if (category) {
    if (fields.status === 'in-use') category.inUse++;
    else if (fields.status === 'faulty') category.repair = (category.repair ?? 0) + 1;
    else category.spare = (category.spare ?? 0) + 1;
  }
  emit();
  return { ok: true, id: v.id };
}

/** Saves the Edit Device form. `originalId` is the asset name before editing (it can be renamed). */
export function updateDevice(originalId: string, edit: DeviceEdit): UpdateDeviceResult {
  const d = DEVICES.find((x) => x.id === originalId);
  if (!d) return { ok: false, error: 'This device no longer exists.' };
  const v = validate(edit, originalId);
  if (!v.ok) return v;
  const id = v.id;
  if (id !== originalId) {
    renamed.forEach((to, from) => to === originalId && renamed.set(from, id));
    renamed.set(originalId, id);
  }
  const fields = clean(edit, id);
  Object.assign(d, { ...fields, model: fields.model || d.model });
  emit();
  return { ok: true, id };
}

export function deleteDevice(id: string): void {
  const i = DEVICES.findIndex((x) => x.id === id);
  if (i >= 0) {
    DEVICES.splice(i, 1);
    emit();
  }
}

/** Placeholder for the label recogniser: the Figma scan frame always matches this keyboard. */
export function findDeviceIdByScan(): string {
  return 'MYPKNTCHR022V3';
}

export function categoryTotal(c: DeviceCategory): number {
  return c.inUse + (c.spare ?? 0) + (c.repair ?? 0);
}
