import { loadSaved, save } from '../saved';
import { storage } from '../storage';

jest.mock('../storage', () => ({ storage: { get: jest.fn(), set: jest.fn() } }));

const broken = () => {
  throw new Error('storage is full or broken');
};

test('a value that cannot be read counts as not saved', () => {
  jest.mocked(storage.get).mockImplementation(broken);
  expect(loadSaved('key', (value) => value)).toBeNull();
});

test('text that is not JSON counts as not saved', () => {
  jest.mocked(storage.get).mockReturnValue('{');
  expect(loadSaved('key', (value) => value)).toBeNull();
});

test('the app goes on when a value cannot be saved', () => {
  jest.mocked(storage.set).mockImplementation(broken);
  expect(() => save('key', 1)).not.toThrow();
});
