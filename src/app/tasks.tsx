import { useRouter } from 'expo-router';

import { TasksScreen } from '@/features/focus/tasks-screen';

export default function TasksRoute() {
  const router = useRouter();
  return (
    // Going back twice, after a double tap, would also leave Focus.
    <TasksScreen onDone={() => router.dismissTo('/focus')} />
  );
}
