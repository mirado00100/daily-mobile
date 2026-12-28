import { useRouter } from 'expo-router';

import { FavouritesScreen } from '@/features/currency/favourites-screen';

export default function FavouritesRoute() {
  const router = useRouter();
  return (
    <FavouritesScreen
      onDone={() => (router.canGoBack() ? router.back() : router.replace('/currency'))}
    />
  );
}
