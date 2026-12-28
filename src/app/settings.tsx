import { useRouter } from 'expo-router';

import { SettingsScreen } from '@/features/settings/settings-screen';

export default function SettingsRoute() {
  const router = useRouter();
  return (
    <SettingsScreen onDone={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
  );
}
