import { useIsFocused, useRouter } from 'expo-router';

import { ConverterScreen } from '@/features/currency/converter-screen';

export default function CurrencyRoute() {
  const router = useRouter();
  return <ConverterScreen onEdit={() => router.push('/favourites')} focused={useIsFocused()} />;
}
