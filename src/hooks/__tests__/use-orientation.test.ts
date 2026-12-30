import { renderHook } from '@testing-library/react-native';
import { usePathname } from 'expo-router';

import { useOrientation } from '../use-orientation';

jest.mock('expo-router', () => ({ usePathname: jest.fn() }));

test.each([
  ['/focus', 'default'],
  ['/', 'portrait_up'],
  ['/weather', 'portrait_up'],
  ['/tasks', 'portrait_up'],
])('%s is held %s', async (path, orientation) => {
  jest.mocked(usePathname).mockReturnValue(path);
  const { result } = await renderHook(useOrientation);
  expect(result.current).toBe(orientation);
});
