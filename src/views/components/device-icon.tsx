import Svg, { Circle, Rect } from 'react-native-svg';

import { PT } from '@/constants/peritrack';

import type { DeviceKind } from '@/models/device';

export type { DeviceKind };

const S = PT.slate;
const W = PT.white;

// Geometry copied from the Figma `device-icon/*` components (40×40 box).
// r = [x, y, w, h, radius, fill, stroke?]   c = [x, y, diameter, fill]
type Shape = ['r', number, number, number, number, number, string, string?] | ['c', number, number, number, string];

const ICONS: Record<DeviceKind, Shape[]> = {
  monitor: [
    ['r', 3, 6, 34, 22, 3, S],
    ['r', 6, 9, 28, 16, 1.5, W],
    ['r', 18, 28, 4, 6, 0, S],
    ['r', 12, 33, 16, 3, 1.5, S],
  ],
  desktop: [
    ['r', 10, 4, 20, 32, 3.5, S],
    ['r', 14, 8, 12, 2, 1, W],
    ['r', 14, 12, 12, 2, 1, W],
    ['r', 14, 16, 12, 2, 1, W],
    ['c', 17, 27, 6, W],
    ['c', 18.5, 28.5, 3, S],
  ],
  laptop: [
    ['r', 6, 6, 28, 19, 3, S],
    ['r', 9, 9, 22, 13, 1.5, W],
    ['r', 1, 26, 38, 5, 2.5, S],
    ['r', 16, 26, 8, 2, 0.75, W],
  ],
  tablet: [
    ['r', 8, 4, 24, 32, 4, S],
    ['r', 11, 8, 18, 21, 1.5, W],
    ['c', 18.5, 32, 3, W],
  ],
  wyse: [
    ['r', 14, 4, 12, 27, 3, S],
    ['c', 18.5, 8, 3, W],
    ['r', 17, 14, 6, 2, 0.75, W],
    ['r', 17, 17, 6, 2, 0.75, W],
    ['r', 17, 20, 6, 2, 0.75, W],
    ['r', 18, 31, 4, 3, 0, S],
    ['r', 10, 33, 20, 3, 1.5, S],
  ],
  printer: [
    ['r', 10, 4, 20, 10, 2, S],
    ['r', 2, 12, 36, 16, 3.5, S],
    ['c', 31, 16, 3, W],
    ['r', 8, 22, 24, 3, 1.5, W],
    ['r', 11, 23, 18, 13, 1.5, W, S],
    ['r', 15, 28, 10, 2, 0.75, S],
    ['r', 15, 31, 7, 2, 0.75, S],
  ],
  docking: [
    ['r', 19, 3, 2, 6, 1, S],
    ['r', 16, 8, 8, 7, 2, S],
    ['r', 1, 16, 38, 15, 4, S],
    ['r', 6, 21, 5, 3, 1, W],
    ['r', 13, 21, 5, 3, 1, W],
    ['r', 20, 21, 5, 3, 1, W],
    ['c', 30, 21, 4, W],
    ['r', 5, 31, 6, 2, 1, S],
    ['r', 29, 31, 6, 2, 1, S],
  ],
  // Figma `device-icon/projector` on the 01c / admin Dashboard Projector card (2026-12-07).
  projector: [
    ['r', 9, 8, 8, 5, 1.5, S],
    ['r', 2, 12, 36, 16, 4, S],
    ['r', 7, 17, 9, 2, 1, W],
    ['r', 7, 21, 9, 2, 1, W],
    ['c', 21, 14, 12, W],
    ['c', 24, 17, 6, S],
    ['r', 6, 28, 5, 3, 1, S],
    ['r', 29, 28, 5, 3, 1, S],
  ],
};

export function DeviceIcon({ kind, size = 40 }: { kind: DeviceKind; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      {ICONS[kind].map((s, i) =>
        s[0] === 'r' ? (
          <Rect
            key={i}
            x={s[1]}
            y={s[2]}
            width={s[3]}
            height={s[4]}
            rx={s[5]}
            fill={s[6]}
            stroke={s[7]}
            strokeWidth={s[7] ? 1.5 : 0}
          />
        ) : (
          <Circle key={i} cx={s[1] + s[3] / 2} cy={s[2] + s[3] / 2} r={s[3] / 2} fill={s[4]} />
        ),
      )}
    </Svg>
  );
}
