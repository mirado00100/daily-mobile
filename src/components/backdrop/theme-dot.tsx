import { useId } from 'react';
import Svg, { Circle, ClipPath, Defs, G, Path } from 'react-native-svg';

import { focusThemes, type FocusTheme } from '@/theme/focus-themes';

type Props = { theme: FocusTheme; size: number };

/** A focus theme in small: its colour, with two waves. */
export function ThemeDot({ theme, size }: Props) {
  const clip = useId();
  const { dot, middle, chip } = focusThemes[theme];
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Defs>
        <ClipPath id={clip}>
          <Circle cx={16} cy={16} r={16} />
        </ClipPath>
      </Defs>
      <G clipPath={`url(#${clip})`}>
        <Circle cx={16} cy={16} r={16} fill={dot} />
        <Path d="M0 17q8-6 16 0t16 0V32H0z" fill={middle} />
        <Path d="M0 24q8 5 16 0t16 0V32H0z" fill={chip} />
      </G>
    </Svg>
  );
}
