import { useIsFocused } from 'expo-router';

import { WeatherScreen } from '@/features/weather/weather-screen';

export default function WeatherRoute() {
  return <WeatherScreen focused={useIsFocused()} />;
}
