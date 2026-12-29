import { useIsFocused } from 'expo-router';

import { FocusScreen } from '@/features/focus/focus-screen';

export default function FocusRoute() {
  return <FocusScreen focused={useIsFocused()} />;
}
