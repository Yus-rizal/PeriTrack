import { useSyncExternalStore } from 'react';

import type { UserRole } from '@/models/staff';

/**
 * MODEL · Session
 * Minimal in-memory sign-in state. Placeholder until real auth exists:
 * it is not persisted, so every app launch starts signed out (Onboarding → Login).
 */
let signedIn = false;
let role: UserRole = 'staff';
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

/** Stand-in for the auth request's round trip; covers the 0.4s button morph plus a short hold. */
const AUTH_DELAY_MS = 1400;

export const session = {
  /**
   * Fake auth: accepts any credentials after a short delay. Replace with a real API call.
   * Demo rule: a Staff ID containing "admin" signs in with the admin role (05 · Admin).
   */
  async signIn(staffId: string, _password: string): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, AUTH_DELAY_MS));
    role = /admin/i.test(staffId) ? 'admin' : 'staff';
    signedIn = true;
    emit();
  },
  signOut() {
    signedIn = false;
    role = 'staff';
    emit();
  },
};

export function useSignedIn() {
  return useSyncExternalStore(subscribe, () => signedIn, () => signedIn);
}

export function useRole(): UserRole {
  return useSyncExternalStore(subscribe, () => role, () => role);
}
