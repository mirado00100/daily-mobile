import { fireEvent, render, screen } from '@testing-library/react-native';

import { SoundsProvider } from '@/features/ambience/sounds-provider';
import { LanguageProvider } from '@/i18n/language-provider';
import { storage } from '@/storage/storage';

import { SettingsScreen } from '../settings-screen';

jest.mock('@/storage/storage');

beforeEach(() => (storage as unknown as { clear(): void }).clear());

const show = () =>
  render(
    <LanguageProvider>
      <SoundsProvider>
        <SettingsScreen onDone={jest.fn()} />
      </SoundsProvider>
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

test('the background sounds are on at first, and stay off once turned off', async () => {
  await show();
  const name = 'Sons d’ambiance';
  expect(screen.getByRole('switch', { name })).toBeChecked();
  await fireEvent(screen.getByRole('switch', { name }), 'valueChange', false);
  expect(screen.getByRole('switch', { name })).not.toBeChecked();
  await screen.unmount();
  await show();
  expect(screen.getByRole('switch', { name })).not.toBeChecked();
});

test('says why the sounds may not be heard', async () => {
  await show();
  expect(
    screen.getByText(/Coupés quand le téléphone est en mode silencieux ou vibreur\./),
  ).toBeTruthy();
});

test('large text leaves room for the switch', async () => {
  await show();
  expect(screen.getByText('Sons d’ambiance')).toHaveStyle({ flexShrink: 1 });
});
