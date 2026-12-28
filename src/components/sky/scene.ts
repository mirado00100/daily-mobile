import type { Scene } from '@/theme';

export function sceneAt(hour: number): Scene {
  if (hour === 5 || hour === 18) return 'dusk';
  return hour > 5 && hour < 18 ? 'day' : 'night';
}
