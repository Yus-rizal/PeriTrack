import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import { DefaultTheme, ThemeProvider } from 'expo-router';
import { Stack } from 'expo-router/stack';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

import { PT } from '@/constants/peritrack';
import { useSignedIn } from '@/models/session';

SplashScreen.preventAutoHideAsync();

const slideFromRight = { animation: 'slide_from_right', animationDuration: 300 } as const;

// Screen flow & transitions: docs/motion-spec.md §2.
export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });
  const ready = fontsLoaded || !!fontError;
  const signedIn = useSignedIn();

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <ThemeProvider value={{ ...DefaultTheme, colors: { ...DefaultTheme.colors, background: PT.bg } }}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: PT.bg } }}>
        {/* Signed out: Onboarding → Login */}
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
          {/* Figma: Onboarding 3 "Sign in" → Login, move in 0.35s ease-out */}
          <Stack.Screen name="login" options={{ animation: 'slide_from_right', animationDuration: 350 }} />
        </Stack.Protected>

        {/* Signed in */}
        <Stack.Protected guard={signedIn} redirectTo="/onboarding">
          {/* Signing-in → Staff & Devices: dissolve 0.35s */}
          <Stack.Screen name="index" options={{ animation: 'fade', animationDuration: 350 }} />
          {/* Nav Home ↔ Stock (06): tab-like, dissolve 0.3s */}
          <Stack.Screen name="stock" options={{ animation: 'fade', animationDuration: 300 }} />
          <Stack.Screen
            name="device/[id]"
            options={({ route }) =>
              // Shutter → Device Detail dissolves; everything else slides in from the right.
              (route.params as { via?: string } | undefined)?.via === 'scan'
                ? { animation: 'fade', animationDuration: 300 }
                : slideFromRight
            }
          />
          {/* Device card → users list for that type (01b) */}
          <Stack.Screen name="devices/[type]" options={slideFromRight} />
          <Stack.Screen name="profile/[id]" options={slideFromRight} />
          {/* Device Detail assignment card → User Device Details (03b) */}
          <Stack.Screen name="staff/[id]" options={slideFromRight} />
          {/* Device Detail pencil → Edit Device (03c): Figma "Move in from bottom", 0.35s ease-out */}
          <Stack.Screen
            name="edit-device/[id]"
            options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom', animationDuration: 350 }}
          />
          <Stack.Screen
            name="scan"
            options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom', animationDuration: 350 }}
          />
        </Stack.Protected>
      </Stack>
    </ThemeProvider>
  );
}
