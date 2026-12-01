import { useEffect } from 'react';
import {
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  type WithSpringConfig,
} from 'react-native-reanimated';

type From = { x?: number; y?: number; fade?: boolean };

/**
 * On-mount entrance (docs/motion-spec.md §3): starts offset (and optionally transparent),
 * springs to rest once. With reduced motion enabled it renders at rest immediately.
 */
export function useEntrance(from: From, config: WithSpringConfig, delay = 0) {
  const reduceMotion = useReducedMotion();
  const p = useSharedValue(reduceMotion ? 1 : 0);
  const { x = 0, y = 0, fade = false } = from;

  useEffect(() => {
    if (!reduceMotion) p.set(withDelay(delay, withSpring(1, config)));
    // Entrance plays once on mount only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return useAnimatedStyle(() => {
    const v = p.get();
    return {
      opacity: fade ? Math.min(v, 1) : 1,
      transform: [
        { translateX: interpolate(v, [0, 1], [x, 0]) },
        { translateY: interpolate(v, [0, 1], [y, 0]) },
      ],
    };
  });
}
