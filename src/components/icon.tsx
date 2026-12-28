import Svg, { Path } from 'react-native-svg';

const CLOUD = 'M7 17h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 10.1 3.5 3.5 0 0 0 7 17z';
const HIGH_CLOUD = 'M7 14h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 7.1 3.5 3.5 0 0 0 7 14z';

const PATHS = {
  sun: 'M7.8 12a4.2 4.2 0 1 0 8.4 0 4.2 4.2 0 1 0-8.4 0M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4',
  moon: 'M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z',
  cloud: CLOUD,
  fog: `${HIGH_CLOUD}M6 17.5h12M8 20.5h8`,
  rain: `${HIGH_CLOUD}M9 17.5 8 20M13 17.5 12 20M17 17.5 16 20`,
  snow: `${HIGH_CLOUD}M8.5 18v.1M12 20.5v.1M15.5 18v.1`,
  storm: `${HIGH_CLOUD}M12.5 14.5 10.5 18h3l-2 3.5`,
  unknown: 'M6 12h12',
  search: 'M4.5 11a6.5 6.5 0 1 0 13 0 6.5 6.5 0 1 0-13 0M16 16l4.5 4.5',
  position:
    'M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21zM9.6 9.7a2.4 2.4 0 1 0 4.8 0 2.4 2.4 0 1 0-4.8 0',
  close: 'M7 7l10 10M17 7 7 17',
  check: 'm5 12.5 4.5 4.5L19 7.5',
  down: 'm6 9 6 6 6-6',
  next: 'm9 5 7 7-7 7',
  back: 'm15 5-7 7 7 7',
  settings:
    'M4 8h9M19 8h1M4 16h1M11 16h9M13 8a3 3 0 1 0 6 0 3 3 0 1 0-6 0M5 16a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  warning: 'M12 4 2.8 19.5h18.4zM12 10v4.5M12 17v.1',
  question:
    'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M9.5 9.7a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.1.9-1.1 1.8M12 16.6v.1',
  swap: 'M8 4v16l-4-4M16 20V4l4 4',
};

export type IconName = keyof typeof PATHS;

type Props = { name: IconName; colour: string; size?: number };

export function Icon({ name, colour, size = 24 }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={PATHS[name]}
        fill="none"
        stroke={colour}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
