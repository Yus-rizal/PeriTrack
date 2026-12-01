import { Easing } from 'react-native-reanimated';

/** Figma spring presets → Reanimated `withSpring` configs (see docs/motion-spec.md §1.1). */
export const spring = {
  gentle: { mass: 1, stiffness: 100, damping: 15 },
  quick: { mass: 1, stiffness: 300, damping: 20 },
  bouncy: { mass: 1, stiffness: 600, damping: 15 },
  slow: { mass: 1, stiffness: 80, damping: 20 },
} as const;

/** Figma timing curves → Reanimated easings (see docs/motion-spec.md §1.2). */
export const ease = {
  out: Easing.out(Easing.cubic),
  inOut: Easing.inOut(Easing.cubic),
};
