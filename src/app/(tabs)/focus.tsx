import { useIsFocused, useRouter } from 'expo-router';

import { FocusScreen } from '@/features/focus/focus-screen';

export default function FocusRoute() {
  const router = useRouter();
  return <FocusScreen focused={useIsFocused()} openTasks={() => router.navigate('/tasks')} />;
}
