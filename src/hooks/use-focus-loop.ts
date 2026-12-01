import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

/**
 * Runs a looping animation only while the screen is focused, and never when the OS
 * "reduce motion" setting is on (docs/motion-spec.md §6). `start` returns its cleanup.
 * Pass `key` to restart (or stop) the loop when it changes — `start` may return
 * `undefined` to stay idle, e.g. for a pager page that isn't visible.
 */
export function useFocusLoop(start: () => (() => void) | undefined, key?: string | number | boolean) {
  const reduceMotion = useReducedMotion();
  useFocusEffect(
    useCallback(() => {
      if (reduceMotion) return;
      return start();
      // `start` is recreated each render; the loop should only restart on focus/key changes.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [reduceMotion, key]),
  );
}
