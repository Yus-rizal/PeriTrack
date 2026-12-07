/**
 * MODEL · Staff
 * Staff records, lookups and adding new users. Ethan Brooks and Lisa come from the
 * Figma frames; the other names come from the 01b Laptop Users list.
 */

export type StaffStatus = 'active' | 'on-leave' | 'offboarded';
export type UserRole = 'staff' | 'admin' | 'intern';

/** Roles in the order the Add user switch shows them, with their display names. Interns get Staff access. */
export const ROLES: { value: UserRole; label: string }[] = [
  { value: 'staff', label: 'Staff' },
  { value: 'admin', label: 'Admin' },
  { value: 'intern', label: 'Intern' },
];

export const roleLabel = (role: UserRole) => ROLES.find((r) => r.value === role)?.label ?? 'Staff';

export type Staff = {
  id: string;
  name: string;
  initials: string;
  position: string;
  department: string;
  floor: string;
  joined: string;
  status: StaffStatus;
  online: boolean;
  email: string;
  role: UserRole;
};

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function person(p: Omit<Staff, 'initials' | 'email' | 'role'> & { role?: UserRole }): Staff {
  return {
    ...p,
    initials: initialsOf(p.name),
    email: `${p.name.toLowerCase().replace(/\s+/g, '.')}@company.com`,
    role: p.role ?? 'staff',
  };
}

const STAFF: Staff[] = [
  person({ id: 'FIN-0231', name: 'Ethan Brooks', position: 'Finance Analyst', department: 'Account', floor: 'Floor 3', joined: '3 Feb 2021', status: 'active', online: true }),
  person({ id: 'LOG-0142', name: 'Lisa', position: 'Logistic Executive', department: 'Logistic', floor: 'Block A', joined: '12 Jan 2023', status: 'active', online: true }),
  // Logistic team from 03e · Edit Device (Assigned to)
  person({ id: 'LOG-0118', name: 'Hafiz Rahman', position: 'Logistic Assistant', department: 'Logistic', floor: 'Block A', joined: '6 Jun 2022', status: 'active', online: false }),
  person({ id: 'LOG-0127', name: 'Siti Aminah', position: 'Warehouse Officer', department: 'Logistic', floor: 'Block A', joined: '19 Sep 2023', status: 'active', online: true }),
  person({ id: 'LOG-0133', name: 'Daniel Wong', position: 'Logistic Coordinator', department: 'Logistic', floor: 'Block A', joined: '2 Jan 2024', status: 'active', online: false }),
  person({ id: 'FIN-0174', name: 'Ahmad Faiz', position: 'Accounts Executive', department: 'Account', floor: 'Floor 3', joined: '8 Aug 2022', status: 'active', online: false }),
  person({ id: 'HR-0045', name: 'Mei Ling', position: 'HR Officer', department: 'HR', floor: 'Floor 2', joined: '15 May 2020', status: 'active', online: true }),
  person({ id: 'IT-0063', name: 'Ravi Kumar', position: 'MIS', department: 'MIS', floor: 'Floor 4', joined: '1 Oct 2019', status: 'active', online: true, role: 'admin' }),
  person({ id: 'MKT-0090', name: 'Nurul Izzah', position: 'Marketing Executive', department: 'Component', floor: 'Floor 1', joined: '4 Mar 2024', status: 'on-leave', online: false }),
  person({ id: 'SAL-0031', name: 'Jason Tan', position: 'Sales Executive', department: 'Core', floor: 'Floor 1', joined: '22 Jun 2021', status: 'active', online: false }),
];

/** Sample signed-in user for demo mode (the nav "profile" icon opens `/profile/me`). */
export const ME_ID = 'FIN-0231';
let meId = ME_ID;

/** Called by the session on sign-in and sign-out. `null` goes back to the sample user. */
export function setMe(id: string | null): void {
  meId = id ?? ME_ID;
}

/** Accepts a staff id or `'me'`; unknown ids fall back to the signed-in user. */
export function getStaff(id: string | undefined | null): Staff {
  const key = !id || id === 'me' ? meId : id;
  return STAFF.find((s) => s.id === key) ?? STAFF.find((s) => s.id === ME_ID)!;
}

/** Every user in the company, A–Z by name (Edit Device "Assigned to"). */
export function getAllStaff(): Staff[] {
  return [...STAFF].sort((a, b) => a.name.localeCompare(b.name));
}

export type Department = { name: string; /** 2-letter badge, e.g. "LG". */ code: string; staffCount: number };

/**
 * The company's departments and their badge codes, in the order the 03f menu lists them (Figma 2026-11-28).
 * Edit Device and Add user pick from this list. (Updated 2026-11-30; sample staff moved Accountant → Account, Production → Component.)
 */
const DEPARTMENTS: { name: string; code: string }[] = [
  { name: 'Logistic', code: 'LG' },
  { name: 'Purchasing', code: 'PC' },
  { name: 'Component', code: 'CM' },
  { name: 'Process Technology', code: 'PT' },
  { name: 'Management', code: 'MN' },
  { name: 'Account', code: 'AC' },
  { name: 'Core', code: 'CO' },
  { name: 'HR', code: 'HR' },
  { name: 'MIS', code: 'MIS' },
  { name: 'Safety', code: 'SF' },
  { name: 'NPI', code: 'NP' },
  { name: 'QA/QC', code: 'QM' },
  { name: 'EHS', code: 'EH' },
];

/** Every department in the company order (03f), with how many staff are in it. Unknown ones go last. */
export function getDepartments(): Department[] {
  const names = [...new Set([...DEPARTMENTS.map((d) => d.name), ...STAFF.map((s) => s.department)])];
  return names.map((name) => ({
    name,
    code: DEPARTMENTS.find((d) => d.name === name)?.code ?? initialsOf(name),
    staffCount: STAFF.filter((s) => s.department === name).length,
  }));
}

/** Like `getStaff` but returns `null` for unknown or missing ids (e.g. spare devices). */
export function findStaff(id: string | null): Staff | null {
  return (id && STAFF.find((s) => s.id === id)) || null;
}

export type NewUser = {
  /** Employee ID typed by the admin, e.g. "FIN-0245". Becomes the staff id. */
  employeeId: string;
  name: string;
  /** Join date, picked on the calendar. */
  joined: Date;
  email: string;
  department: string;
  role: UserRole;
};

export type AddUserResult = { ok: true; staff: Staff } | { ok: false; error: string };

/** "26 Nov 2026", the format every `joined` date uses. */
export function formatJoined(d: Date): string {
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Admin "Add user". Validates, then stores the user in memory (replace with an API call). */
export function addStaff(input: NewUser): AddUserResult {
  const id = input.employeeId.trim().toUpperCase();
  const name = input.name.trim();
  const joined = formatJoined(input.joined);
  const email = input.email.trim().toLowerCase();
  const department = input.department.trim();
  if (!id) return { ok: false, error: 'Enter the employee ID.' };
  if (/\s/.test(id)) return { ok: false, error: "The employee ID can't contain spaces." };
  if (STAFF.some((s) => s.id === id)) return { ok: false, error: 'A user with this employee ID already exists.' };
  if (!name) return { ok: false, error: 'Enter the full name.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'Enter a valid work email.' };
  if (STAFF.some((s) => s.email === email)) return { ok: false, error: 'A user with this email already exists.' };
  if (!getDepartments().some((d) => d.name === department)) return { ok: false, error: 'Choose a department.' };

  const staff: Staff = {
    id,
    name,
    initials: initialsOf(name),
    position: input.role === 'admin' ? 'Administrator' : roleLabel(input.role),
    department,
    floor: '—',
    joined,
    status: 'active',
    online: false,
    email,
    role: input.role,
  };
  STAFF.push(staff);
  return { ok: true, staff };
}
