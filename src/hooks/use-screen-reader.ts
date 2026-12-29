import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** Whether the phone reads the screen aloud. */
export function useScreenReader(): boolean {
  const [on, setOn] = useState(false);

  useEffect(() => {
    let left = false;
    void AccessibilityInfo.isScreenReaderEnabled().then((enabled) => {
      if (!left) setOn(enabled);
    });
    const subscription = AccessibilityInfo.addEventListener('screenReaderChanged', setOn);
    return () => {
      left = true;
      subscription.remove();
    };
  }, []);

  return on;
}
