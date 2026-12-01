import { useEffect, useRef, useState } from 'react';

import { addStaff, getDepartments, roleLabel, ROLES, type UserRole } from '@/models/staff';

const TOAST_MS = 2500; // motion-spec §4.6: the toast stays 2.5 s

/**
 * CONTROLLER · 05 Admin — Add-user sheet and "user added" toast.
 * Owns the form; saving goes through the staff model.
 */
export function useAddUserController() {
  const [open, setOpen] = useState(false);
  const [employeeId, setEmployeeId] = useState('');
  const [name, setName] = useState('');
  const [joined, setJoined] = useState(() => new Date());
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('');
  const [role, setRole] = useState<UserRole>('staff');
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  const reset = () => {
    setEmployeeId('');
    setName('');
    setJoined(new Date());
    setEmail('');
    setDepartment('');
    setRole('staff');
    setError(null);
  };

  const departments = getDepartments();

  const showToast = (message: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(null), TOAST_MS);
  };

  return {
    open,
    openSheet: () => {
      reset();
      setOpen(true);
    },
    closeSheet: () => setOpen(false),

    employeeId,
    setEmployeeId,
    name,
    setName,
    joined,
    setJoined,
    email,
    setEmail,
    department,
    setDepartment,
    /** Badge code of the chosen department, e.g. "FN". */
    departmentCode: departments.find((d) => d.name === department)?.code ?? null,
    /** Every department in the company; like 03f, the chosen one first, then company order. */
    departments: [...departments].sort((a, b) => Number(b.name === department) - Number(a.name === department)),
    role,
    setRole,
    roles: ROLES,
    error,
    canSubmit:
      employeeId.trim().length > 0 && name.trim().length > 0 && email.trim().length > 0 && department.length > 0,

    submit: () => {
      const result = addStaff({
        employeeId,
        name,
        joined,
        email,
        department,
        role,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setOpen(false);
      showToast(`${result.staff.name} added as ${roleLabel(role)}`);
    },

    toast,
  };
}
