import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { PT } from '@/constants/peritrack';
import type { StockGroup } from '@/models/stock';

/** Stacked boxes, Figma `icon/stock` (20×20): the Stock tab in the bottom nav. */
export function StockIcon({ size = 20, color = PT.navIcon }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20">
      <Rect x={5} y={1} width={10} height={8} rx={1.5} fill={color} />
      <Rect x={9} y={1} width={2} height={3} fill={PT.white} />
      <Rect x={0} y={10} width={9.5} height={9} rx={1.5} fill={color} />
      <Rect x={3.75} y={10} width={2} height={3} fill={PT.white} />
      <Rect x={10.5} y={10} width={9.5} height={9} rx={1.5} fill={color} />
      <Rect x={14.25} y={10} width={2} height={3} fill={PT.white} />
    </Svg>
  );
}

/** "+" of the Add stock button (14px, stroke 2.2). */
export function PlusIcon({ size = 14, color = PT.gradBottom }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 14 14">
      <Path d="M 7 1 V 13 M 1 7 H 13" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
    </Svg>
  );
}

const S = PT.slate;

/** 40×40 product art for stock rows, same flat slate style as the device icons. */
function CableIcon({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Rect x={5} y={4} width={10} height={12} rx={2.5} fill={S} />
      <Rect x={8} y={1} width={4} height={4} rx={1} fill={S} />
      <Rect x={25} y={24} width={10} height={12} rx={2.5} fill={S} />
      <Rect x={28} y={35} width={4} height={4} rx={1} fill={S} />
      <Path d="M 10 16 V 22 C 10 27 14 28 20 28 H 24 C 28 28 30 26 30 24" stroke={S} strokeWidth={3} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

function MouseIcon({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Rect x={10} y={4} width={20} height={32} rx={10} fill={S} />
      <Rect x={19} y={9} width={2} height={7} rx={1} fill={PT.white} />
      <Rect x={10} y={18} width={20} height={1.5} fill={PT.white} />
    </Svg>
  );
}

/** Keyboard: body with three rows of keys and a space bar. */
function KeyboardIcon({ size }: { size: number }) {
  const keys = [];
  for (let row = 0; row < 3; row++) {
    const count = row === 1 ? 8 : 9;
    const x0 = row === 1 ? 7.6 : 5.5;
    for (let k = 0; k < count; k++) {
      keys.push(<Rect key={`${row}-${k}`} x={x0 + k * 3.4} y={13 + row * 4} width={2.4} height={2.4} rx={0.6} fill={PT.white} />);
    }
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Rect x={2} y={10} width={36} height={22} rx={3.5} fill={S} />
      {keys}
      <Rect x={12} y={25} width={16} height={2.6} rx={0.8} fill={PT.white} />
    </Svg>
  );
}

function BoxIcon({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Path d="M 20 4 L 36 11 L 36 29 L 20 36 L 4 29 L 4 11 Z" fill={S} />
      <Path d="M 4 11 L 20 18 L 36 11 M 20 18 L 20 36" stroke={PT.white} strokeWidth={1.8} fill="none" strokeLinejoin="round" />
    </Svg>
  );
}

/** Toner cartridge: body, grip, label and drum end (Figma 06 · Stock rows). */
function TonerIcon({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Rect x={12} y={8} width={16} height={7} rx={2} fill={S} />
      <Rect x={15} y={10} width={10} height={2} rx={1} fill={PT.white} />
      <Rect x={3} y={13} width={34} height={16} rx={4} fill={S} />
      <Rect x={7} y={17} width={17} height={8} rx={1.5} fill={PT.white} />
      <Rect x={9} y={19} width={10} height={1.5} rx={0.75} fill={S} />
      <Rect x={9} y={22} width={7} height={1.5} rx={0.75} fill={S} />
      <Circle cx={30.5} cy={20.5} r={3.5} fill={PT.white} />
      <Circle cx={30.5} cy={20.5} r={1.75} fill={S} />
      <Rect x={6} y={29} width={28} height={3} rx={1.5} fill={S} />
    </Svg>
  );
}

/** 40×40 art for a stock row, by its section (see `stockGroup` in the model). */
export function ProductIcon({ group, size = 32 }: { group: StockGroup; size?: number }) {
  switch (group) {
    case 'toner':
      return <TonerIcon size={size} />;
    case 'cables':
      return <CableIcon size={size} />;
    case 'keyboard':
      return <KeyboardIcon size={size} />;
    case 'mouse':
      return <MouseIcon size={size} />;
    default:
      return <BoxIcon size={size} />;
  }
}
