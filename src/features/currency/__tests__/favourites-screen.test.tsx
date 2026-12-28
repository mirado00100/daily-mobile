import { fireEvent, render, screen } from '@testing-library/react-native';

import { FavouritesScreen } from '../favourites-screen';
import { PreferencesProvider } from '../preferences';

jest.mock('@/storage/storage', () => ({ storage: { get: () => null, set: jest.fn() } }));

test('a currency is added and removed by pressing it', async () => {
  await render(
    <PreferencesProvider>
      <FavouritesScreen onDone={jest.fn()} />
    </PreferencesProvider>,
  );
  const dollar = () => screen.getByRole('checkbox', { name: 'Dollar américain' });

  expect(dollar()).toBeChecked();
  await fireEvent.press(dollar());
  expect(dollar()).not.toBeChecked();
  await fireEvent.press(dollar());
  expect(dollar()).toBeChecked();
});
