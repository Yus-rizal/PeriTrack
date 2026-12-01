import Svg, { G, Path } from 'react-native-svg';

import { PT } from '@/constants/peritrack';

/** Line icons copied from the Figma vectors (01b, 03b, 05 frames). Stroke-only, round caps. */

type IconProps = { size?: number; color?: string };

const stroke = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/** 18px search (01b search bar). */
export function SearchIcon({ size = 18, color = PT.grey }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 18 18">
      <Path d="M 13.5 8 C 13.5 11.04 11.04 13.5 8 13.5 C 4.96 13.5 2.5 11.04 2.5 8 C 2.5 4.96 4.96 2.5 8 2.5 C 11.04 2.5 13.5 4.96 13.5 8 Z" stroke={color} strokeWidth={1.8} {...stroke} />
      <Path d="M 12.2 12.2 L 16 16" stroke={color} strokeWidth={1.8} {...stroke} />
    </Svg>
  );
}

/** 16px chevron at the end of list rows. */
export function ChevronRight({ size = 16, color = PT.grey }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      <Path d="M 6 3.5 L 10.5 8 L 6 12.5" stroke={color} strokeWidth={2} {...stroke} />
    </Svg>
  );
}

/** 22px detail-row icons (03b · User Device Details). */
export function CalendarIcon({ size = 22, color = PT.slate }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 22 22">
      <G transform="translate(3 4.5)">
        <Path d="M 3 0 L 13 0 C 14.66 0 16 1.34 16 3 L 16 11 C 16 12.66 14.66 14 13 14 L 3 14 C 1.34 14 0 12.66 0 11 L 0 3 C 0 1.34 1.34 0 3 0 Z" stroke={color} strokeWidth={1.8} {...stroke} />
      </G>
      <G transform="translate(3 2.5)">
        <Path d="M 0 6.5 L 16 6.5 M 4.5 0 L 4.5 4 M 11.5 0 L 11.5 4" stroke={color} strokeWidth={1.8} {...stroke} />
      </G>
    </Svg>
  );
}

export function BuildingIcon({ size = 22, color = PT.slate }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 22 22">
      <G transform="translate(2 3.5)">
        <Path
          d="M 1.5 15.5 L 1.5 2 C 1.5 0.9 2.4 0 3.5 0 L 9.5 0 C 10.6 0 11.5 0.9 11.5 2 L 11.5 15.5 M 11.5 5.5 L 14.5 5.5 C 15.6 5.5 16.5 6.4 16.5 7.5 L 16.5 15.5 M 0 15.5 L 18 15.5 M 5 4 L 8 4 M 5 7.5 L 8 7.5 M 5 11 L 8 11"
          stroke={color}
          strokeWidth={1.8}
          {...stroke}
        />
      </G>
    </Svg>
  );
}

export function BriefcaseIcon({ size = 22, color = PT.slate }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 22 22">
      <G transform="translate(2.5 6.5)">
        <Path d="M 3 0 L 14 0 C 15.66 0 17 1.34 17 3 L 17 9 C 17 10.66 15.66 12 14 12 L 3 12 C 1.34 12 0 10.66 0 9 L 0 3 C 0 1.34 1.34 0 3 0 Z" stroke={color} strokeWidth={1.8} {...stroke} />
      </G>
      <G transform="translate(2.5 3)">
        <Path d="M 5.5 3.5 L 5.5 2 C 5.5 0.9 6.4 0 7.5 0 L 9.5 0 C 10.6 0 11.5 0.9 11.5 2 L 11.5 3.5 M 0 8.5 L 17 8.5" stroke={color} strokeWidth={1.8} {...stroke} />
      </G>
    </Svg>
  );
}

export function CheckCircleIcon({ size = 22, color = PT.slate }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 22 22">
      <Path d="M 19 11 C 19 15.42 15.42 19 11 19 C 6.58 19 3 15.42 3 11 C 3 6.58 6.58 3 11 3 C 15.42 3 19 6.58 19 11 Z" stroke={color} strokeWidth={1.8} {...stroke} />
      <Path d="M 7.5 11.2 L 9.9 13.6 L 14.5 8.8" stroke={color} strokeWidth={1.8} {...stroke} />
    </Svg>
  );
}

/** 18px person-with-plus (05 Admin "Add user" button). */
export function AddUserIcon({ size = 18, color = PT.gradBottom }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 18 18">
      <Path d="M 10.2 6 C 10.2 7.77 8.77 9.2 7 9.2 C 5.23 9.2 3.8 7.77 3.8 6 C 3.8 4.23 5.23 2.8 7 2.8 C 8.77 2.8 10.2 4.23 10.2 6 Z" stroke={color} strokeWidth={1.8} {...stroke} />
      <Path d="M 1.5 15.5 C 2.1 12.5 4.3 10.9 7 10.9 C 9.7 10.9 11.9 12.5 12.5 15.5" stroke={color} strokeWidth={1.8} {...stroke} />
      <Path d="M 14.5 5 L 14.5 10 M 12 7.5 L 17 7.5" stroke={color} strokeWidth={1.8} {...stroke} />
    </Svg>
  );
}

/** 22px picture-with-plus (Add / Edit Device "Insert image"). */
export function ImageAddIcon({ size = 22, color = PT.gradBottom }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 22 22">
      <Path d="M 12 3.5 L 6 3.5 C 4.6 3.5 3.5 4.6 3.5 6 L 3.5 16 C 3.5 17.4 4.6 18.5 6 18.5 L 16 18.5 C 17.4 18.5 18.5 17.4 18.5 16 L 18.5 10" stroke={color} strokeWidth={1.8} {...stroke} />
      <Path d="M 3.8 15.2 L 7.6 11.4 C 8.2 10.8 9.1 10.8 9.7 11.4 L 13 14.7 M 12 13.7 L 13.3 12.4 C 13.9 11.8 14.8 11.8 15.4 12.4 L 18.3 15.3" stroke={color} strokeWidth={1.8} {...stroke} />
      <Path d="M 17 2.5 L 17 7.5 M 14.5 5 L 19.5 5" stroke={color} strokeWidth={1.8} {...stroke} />
    </Svg>
  );
}

/** 14px tick (toast). */
export function CheckIcon({ size = 14, color = PT.white }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 14 14">
      <Path d="M 2.63 7.44 L 5.43 10.24 L 11.38 4.2" stroke={color} strokeWidth={2.1} {...stroke} />
    </Svg>
  );
}

/** 16px chevron at the end of dropdown fields (03c). */
export function ChevronDown({ size = 16, color = PT.grey }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      <Path d="M 4 6 L 8 10 L 12 6" stroke={color} strokeWidth={2} {...stroke} />
    </Svg>
  );
}

/** 18px ✕ on the Edit Device close button (03c). */
export function CloseIcon({ size = 18, color = PT.ink }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 18 18">
      <Path d="M 4 4 L 14 14 M 14 4 L 4 14" stroke={color} strokeWidth={2} {...stroke} />
    </Svg>
  );
}

/** 20px pencil on the Device Detail edit button (03). */
export function PencilIcon({ size = 20, color = PT.ink }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20">
      <G transform="translate(3.5 2.91)">
        <Path d="M 9.3 0.79 L 12.8 4.29 M 0 13.59 L 0.9 9.69 L 10.1 0.49 C 10.25 0.33 10.43 0.21 10.63 0.13 C 10.82 0.04 11.04 0 11.25 0 C 11.46 0 11.68 0.04 11.87 0.13 C 12.07 0.21 12.25 0.33 12.4 0.49 L 13.1 1.19 C 13.25 1.34 13.38 1.52 13.46 1.71 C 13.54 1.91 13.59 2.12 13.59 2.34 C 13.59 2.55 13.54 2.76 13.46 2.96 C 13.38 3.16 13.25 3.34 13.1 3.49 L 3.9 12.69 L 0 13.59 Z" stroke={color} strokeWidth={1.8} {...stroke} />
      </G>
    </Svg>
  );
}

/** 16px tick marking the selected option in a dropdown menu (03d). */
export function TickIcon({ size = 16, color = PT.gradBottom }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      <Path d="M 3 8.5 L 6.2 11.7 L 13 4.8" stroke={color} strokeWidth={2.2} {...stroke} />
    </Svg>
  );
}

/** 18px person with ✕ — "Unassign · mark as Spare" in the Assigned to menu (03e). */
export function UnassignIcon({ size = 18, color = PT.red }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 18 18">
      <Path d="M 10.2 6 C 10.2 7.77 8.77 9.2 7 9.2 C 5.23 9.2 3.8 7.77 3.8 6 C 3.8 4.23 5.23 2.8 7 2.8 C 8.77 2.8 10.2 4.23 10.2 6 Z" stroke={color} strokeWidth={1.8} {...stroke} />
      <Path d="M 1.5 15.5 C 2.1 12.5 4.3 10.9 7 10.9 C 8.4 10.9 9.6 11.3 10.6 12 M 12 12 L 16 16 M 16 12 L 12 16" stroke={color} strokeWidth={1.8} {...stroke} />
    </Svg>
  );
}
