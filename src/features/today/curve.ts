type Size = { step: number; top: number; bottom: number };

/** A smaller range is not stretched to the full height: one degree would look like ten. */
const MIN_RANGE = 6;

/** Places one value in the middle of each step. An unknown value has no height, and the line skips it. */
export function curve(
  values: (number | null)[],
  { step, top, bottom }: Size,
): { heights: (number | null)[]; line: string | null } {
  const known = values.filter((value) => value !== null);
  const low = Math.min(...known);
  const high = Math.max(...known);
  const range = Math.max(high - low, MIN_RANGE);
  const middle = (low + high) / 2;

  const heights = values.map((value) =>
    value === null ? null : (top + bottom) / 2 - ((value - middle) / range) * (bottom - top),
  );
  const points = heights.flatMap((y, index) =>
    y === null ? [] : [{ x: (index + 0.5) * step, y }],
  );

  const line = points
    .map(({ x, y }, index) => {
      const previous = points[index - 1];
      if (!previous) return `M${x} ${y}`;
      const half = (previous.x + x) / 2;
      return `C${half} ${previous.y} ${half} ${y} ${x} ${y}`;
    })
    .join('');
  return { heights, line: points.length > 1 ? line : null };
}
