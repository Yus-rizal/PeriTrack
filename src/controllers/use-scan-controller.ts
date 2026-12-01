import { router } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { findDeviceIdByScan } from '@/models/device';

export const SCAN_MODES = ['Serial tag', 'Photo'] as const;
export type ScanMode = (typeof SCAN_MODES)[number];

/**
 * CONTROLLER · 04 Scan Asset Tag
 * Owns the flash and mode state and turns a capture into a device lookup.
 */
export function useScanController() {
  const [flash, setFlash] = useState(false);
  const [mode, setMode] = useState<ScanMode>('Serial tag');

  return {
    flash,
    toggleFlash: () => setFlash((v) => !v),
    modes: SCAN_MODES,
    mode,
    setMode,

    close: () => router.back(),
    capture: () =>
      router.replace({ pathname: '/device/[id]', params: { id: findDeviceIdByScan(), via: 'scan' } }),
    openGallery: () => Alert.alert('Gallery', 'Picking a photo of the asset label is not built yet.'),
  };
}
