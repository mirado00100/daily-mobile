import { useRouter } from 'expo-router';

import { AlertsScreen } from '@/features/alerts/alerts-screen';

export default function AlertsRoute() {
  const router = useRouter();
  return (
    <AlertsScreen
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      onChoosePlace={() => router.dismissTo('/weather')}
    />
  );
}
