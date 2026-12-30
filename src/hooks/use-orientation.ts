import { usePathname } from 'expo-router';

/** Only Focus turns with the phone, and only when the phone's own rotation is on. */
export const useOrientation = () => (usePathname() === '/focus' ? 'default' : 'portrait_up');
