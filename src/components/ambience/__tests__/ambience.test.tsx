import { act, render } from '@testing-library/react-native';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { AppState, type AppStateStatus } from 'react-native';

import { FADE_MS, sounds } from '@/theme/sounds';

import { Ambience } from '../ambience';

jest.mock('expo-audio', () => ({ createAudioPlayer: jest.fn(), setAudioModeAsync: jest.fn() }));

const newPlayer = () => ({
  volume: 1,
  loop: false,
  play: jest.fn(),
  pause: jest.fn(),
  remove: jest.fn(),
  release: jest.fn(),
});
let players: ReturnType<typeof newPlayer>[];
let changeAppState: (state: AppStateStatus) => void;

const wait = (ms: number) => act(async () => jest.advanceTimersByTime(ms));

beforeEach(() => {
  jest.useFakeTimers();
  players = [];
  jest
    .mocked(setAudioModeAsync)
    .mockReset()
    .mockResolvedValue(undefined as never);
  jest
    .mocked(createAudioPlayer)
    .mockReset()
    .mockImplementation(() => {
      const player = newPlayer();
      players.push(player);
      return player as never;
    });
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_, listener) => {
    changeAppState = listener as typeof changeAppState;
    return { remove: jest.fn() } as never;
  });
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test('loops the sound, and brings it up to its volume', async () => {
  await render(<Ambience on heard sound={sounds.night} />);
  expect(createAudioPlayer).toHaveBeenCalledWith(sounds.night.file);
  expect(players[0]).toMatchObject({ loop: true, volume: 0 });
  expect(players[0]?.play).toHaveBeenCalled();
  await wait(FADE_MS / 2);
  expect(players[0]?.volume).toBeGreaterThan(0);
  expect(players[0]?.volume).toBeLessThan(sounds.night.volume);
  await wait(FADE_MS);
  expect(players[0]?.volume).toBeCloseTo(sounds.night.volume);
});

test('respects silent mode, and never stops the sound of other apps', async () => {
  await render(<Ambience on heard sound={sounds.day} />);
  expect(setAudioModeAsync).toHaveBeenCalledWith({
    playsInSilentMode: false,
    interruptionMode: 'mixWithOthers',
    shouldPlayInBackground: false,
  });
});

test('plays in silent mode a sound that the person started, and no other', async () => {
  const started = { ...sounds.night, inSilentMode: true };
  const view = await render(<Ambience on heard sound={started} />);
  expect(setAudioModeAsync).toHaveBeenLastCalledWith(
    expect.objectContaining({ playsInSilentMode: true, shouldPlayInBackground: false }),
  );
  await wait(FADE_MS * 2);
  await view.rerender(<Ambience on heard sound={sounds.day} />);
  await wait(FADE_MS * 2);
  expect(setAudioModeAsync).toHaveBeenLastCalledWith(
    expect.objectContaining({ playsInSilentMode: false }),
  );
  // The mode changes once the first sound is gone, and before the next one starts.
  const [first, second] = players;
  const changed = jest.mocked(setAudioModeAsync).mock.invocationCallOrder[1]!;
  expect(first!.release.mock.invocationCallOrder[0]).toBeLessThan(changed);
  expect(second!.play.mock.invocationCallOrder[0]).toBeGreaterThan(changed);
});

test('stays silent when silent mode can’t be respected', async () => {
  jest.spyOn(console, 'warn').mockImplementation();
  jest.mocked(setAudioModeAsync).mockRejectedValue(new Error('refused'));
  await render(<Ambience on heard sound={sounds.day} />);
  await wait(FADE_MS * 2);
  for (const player of players) expect(player.play).not.toHaveBeenCalled();
});

test('fades out before the next sound starts', async () => {
  const view = await render(<Ambience on heard sound={sounds.day} />);
  await wait(FADE_MS * 2);
  await view.rerender(<Ambience on heard sound={sounds.stormy} />);
  expect(players).toHaveLength(1);
  await wait(FADE_MS * 2);
  expect(players[0]?.pause).toHaveBeenCalled();
  expect(players[0]?.release).toHaveBeenCalled();
  expect(createAudioPlayer).toHaveBeenLastCalledWith(sounds.stormy.file);
  await wait(FADE_MS * 2);
  expect(players[1]?.volume).toBeCloseTo(sounds.stormy.volume);
});

test('fades out where it is not heard, then goes on with the same sound', async () => {
  const view = await render(<Ambience on heard sound={sounds.day} />);
  await wait(FADE_MS * 2);
  await view.rerender(<Ambience on heard={false} sound={sounds.day} />);
  expect(players[0]?.pause).not.toHaveBeenCalled();
  await wait(FADE_MS * 2);
  expect(players[0]?.pause).toHaveBeenCalledTimes(1);
  await view.rerender(<Ambience on heard sound={sounds.day} />);
  await wait(FADE_MS * 2);
  expect(players).toHaveLength(1);
  expect(players[0]?.play).toHaveBeenCalledTimes(2);
  expect(players[0]?.volume).toBeCloseTo(sounds.day.volume);
});

test('stops at once when it is turned off', async () => {
  const view = await render(<Ambience on heard sound={sounds.day} />);
  await wait(FADE_MS * 2);
  await view.rerender(<Ambience on={false} heard sound={sounds.day} />);
  expect(players[0]?.pause).toHaveBeenCalled();
});

test('loads nothing while it is off', async () => {
  await render(<Ambience on={false} heard sound={sounds.day} />);
  await wait(FADE_MS * 2);
  expect(createAudioPlayer).not.toHaveBeenCalled();
});

test('stops in the background, and comes back with the app', async () => {
  await render(<Ambience on heard sound={sounds.day} />);
  await wait(FADE_MS * 2);
  await act(async () => changeAppState('background'));
  expect(players[0]?.pause).toHaveBeenCalled();
  await act(async () => changeAppState('active'));
  await wait(FADE_MS * 2);
  expect(players[0]?.play).toHaveBeenCalledTimes(2);
  expect(players[0]?.volume).toBeCloseTo(sounds.day.volume);
});

test('the app goes on without a sound that can’t be played', async () => {
  const warn = jest.spyOn(console, 'warn').mockImplementation();
  jest.mocked(createAudioPlayer).mockImplementation(() => {
    throw new Error('no audio');
  });
  const view = await render(<Ambience on heard sound={sounds.day} />);
  await wait(FADE_MS * 2);
  await view.rerender(<Ambience on={false} heard sound={sounds.day} />);
  expect(warn).toHaveBeenCalled();
});

test('releases the sound when it is removed', async () => {
  const view = await render(<Ambience on heard sound={sounds.day} />);
  await view.unmount();
  // Removing a player doesn't stop it.
  expect(players[0]?.pause).toHaveBeenCalledTimes(1);
  expect(players[0]?.remove).toHaveBeenCalledTimes(1);
  expect(players[0]?.release).toHaveBeenCalledTimes(1);
});
