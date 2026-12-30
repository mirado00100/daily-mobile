import { useIsFocused, useNavigation, useRouter } from 'expo-router';
import { useLayoutEffect } from 'react';

import { useFocus } from '@/features/focus/focus-provider';
import { FocusScreen } from '@/features/focus/focus-screen';
import { tabColours } from '@/features/focus/tab-colours';

export default function FocusRoute() {
  const router = useRouter();
  const navigation = useNavigation();
  const { theme } = useFocus();

  useLayoutEffect(() => navigation.setOptions(tabColours(theme)), [navigation, theme]);

  return <FocusScreen focused={useIsFocused()} openTasks={() => router.navigate('/tasks')} />;
}
