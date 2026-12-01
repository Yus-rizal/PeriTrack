/**
 * One-shot message passed from a screen that's closing to the screen underneath it,
 * e.g. Edit Device → Device Detail "Changes saved" toast (motion-spec §4.4c).
 */
let pending: string | null = null;

export const flash = {
  set(message: string) {
    pending = message;
  },
  /** Returns the message once, then clears it. */
  take(): string | null {
    const m = pending;
    pending = null;
    return m;
  },
};
