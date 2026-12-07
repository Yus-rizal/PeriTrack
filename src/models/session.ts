import { useSyncExternalStore } from 'react';

import { setMe, type UserRole } from '@/models/staff';

/**
 * MODEL · Session
 * Sign-in state, checked by the PHP API in `server/` when EXPO_PUBLIC_API_URL is set.
 * It is not persisted, so every app launch starts signed out (Onboarding → Login).
 */
const API_URL = process.env.EXPO_PUBLIC_API_URL;
const TIMEOUT_MS = 10_000;

let signedIn = false;
let token: string | null = null;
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

type LoginResponse = { token: string; user: { id: string; role: UserRole } };

/** Errors thrown here carry a message that can be shown to the user. */
async function requestLogin(staffId: string, password: string): Promise<LoginResponse> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  let ok: boolean;
  let body: Partial<LoginResponse> & { error?: string };
  try {
    const res = await fetch(`${API_URL}/login.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ staffId, password }),
      signal: abort.signal,
    });
    ok = res.ok;
    body = await res.json();
  } catch {
    throw new Error("Can't reach the PeriTrack server. Check your connection and try again.");
  } finally {
    clearTimeout(timer);
  }
  if (!ok || !body.token || !body.user) throw new Error(body.error ?? 'Something went wrong. Try again.');
  return { token: body.token, user: body.user };
}

/** Demo mode: stand-in for the auth request's round trip; covers the 0.4s button morph plus a short hold. */
const AUTH_DELAY_MS = 1400;

export const session = {
  /**
   * Signs in through the API. Without EXPO_PUBLIC_API_URL the app runs in demo mode and accepts any credentials;
   * there, a Staff ID containing "admin" signs in with the admin role (05 · Admin).
   */
  async signIn(staffId: string, password: string): Promise<void> {
    if (API_URL) {
      const res = await requestLogin(staffId, password);
      token = res.token;
      role = res.user.role;
      setMe(res.user.id);
    } else {
      await new Promise((resolve) => setTimeout(resolve, AUTH_DELAY_MS));
      role = /admin/i.test(staffId) ? 'admin' : 'staff';
    }
    signedIn = true;
    emit();
  },
  signOut() {
    if (token) {
      // Signing out on the phone shouldn't wait for, or fail with, the server.
      fetch(`${API_URL}/logout.php`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
      token = null;
    }
    setMe(null);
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
