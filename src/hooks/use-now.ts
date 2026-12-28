import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

const ONE_MINUTE = 60_000;

/** The time, checked every minute and each time the app comes back. */
export function useNow(): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const update = () => setNow(Date.now());
    const timer = setInterval(update, ONE_MINUTE);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') update();
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);

  return now;
}
