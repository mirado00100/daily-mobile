import { fireEvent, render, screen } from '@testing-library/react-native';

import { LanguageProvider } from '@/i18n/language-provider';

import { SettingsScreen } from '../settings-screen';

jest.mock('@/storage/storage', () => {
  const items = new Map<string, string>();
  return {
    storage: {
      get: (key: string) => items.get(key) ?? null,
      set: (key: string, value: string) => void items.set(key, value),
    },
  };
});

const show = () =>
  render(
    <LanguageProvider>
      <SettingsScreen onDone={jest.fn()} />
    </LanguageProvider>,
  );

test('starts in French, then changes the language and remembers it', async () => {
  await show();
  expect(screen.getByRole('header', { name: 'Réglages' })).toBeTruthy();
  expect(screen.getByRole('radio', { name: 'Français' })).toBeChecked();
  await fireEvent.press(screen.getByRole('radio', { name: 'English' }));
  expect(screen.getByRole('header', { name: 'Settings' })).toBeTruthy();
  await screen.unmount();
  await show();
  expect(screen.getByRole('radio', { name: 'English' })).toBeChecked();
});
