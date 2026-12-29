import { requireOptionalNativeModule } from 'expo';

type LockScreen = {
  isLocked(): boolean;
  showOverLockScreen(shown: boolean): void;
  unlock(): Promise<boolean>;
};

/** Written in `modules/lock-screen`, for Android only. It doesn't exist in Expo Go. */
const native = requireOptionalNativeModule<LockScreen>('LockScreen');

export const isLocked = (): boolean => native?.isLocked() ?? false;

/** Whether the app stays visible when the phone is locked. */
export const showOverLockScreen = (shown: boolean): void => native?.showOverLockScreen(shown);

/** Asks the person to unlock the phone. Gives false when they don't. */
export const unlock = async (): Promise<boolean> => (native ? native.unlock() : true);
