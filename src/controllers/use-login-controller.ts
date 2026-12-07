import { useState } from 'react';
import { Alert } from 'react-native';

import { session } from '@/models/session';

/**
 * CONTROLLER · 00 Login
 * Form state and the sign-in action. When `session.signIn` resolves, the root layout's
 * `Stack.Protected` guard swaps to the signed-in screens automatically.
 */
export function useLoginController() {
  const [staffId, setStaffId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [signingIn, setSigningIn] = useState(false);

  const signIn = async () => {
    if (signingIn) return;
    setSigningIn(true);
    try {
      await session.signIn(staffId, password);
    } catch (e) {
      setSigningIn(false);
      Alert.alert('Sign in failed', e instanceof Error ? e.message : 'Something went wrong. Try again.');
    }
  };

  return {
    staffId,
    setStaffId,
    password,
    setPassword,
    showPassword,
    togglePassword: () => setShowPassword((v) => !v),
    remember,
    toggleRemember: () => setRemember((v) => !v),
    signingIn,
    signIn,
    forgotPassword: () => Alert.alert('Forgot password', 'Contact the IT Helpdesk to reset your password.'),
  };
}
