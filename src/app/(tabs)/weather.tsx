import { useIsFocused, useRouter } from 'expo-router';

import { WeatherScreen } from '@/features/weather/weather-screen';

export default function WeatherRoute() {
  const router = useRouter();
  return (
    <WeatherScreen focused={useIsFocused()} openSettings={() => router.navigate('/settings')} />
  );
}
