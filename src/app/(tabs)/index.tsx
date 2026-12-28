import { useIsFocused, useRouter } from 'expo-router';

import { TodayScreen } from '@/features/today/today-screen';

export default function TodayRoute() {
  const router = useRouter();
  return (
    <TodayScreen
      focused={useIsFocused()}
      open={{
        weather: () => router.navigate('/weather'),
        currency: () => router.navigate('/currency'),
        alerts: () => router.navigate('/alerts'),
        settings: () => router.navigate('/settings'),
      }}
    />
  );
}
