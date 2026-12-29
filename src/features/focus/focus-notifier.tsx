import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

import { useStrings } from '@/i18n';
import { loadSaved, save } from '@/storage/saved';

import { announcements, type Announcement } from './announcements';
import { useFocus } from './focus-provider';
import { sessionsOf, timeLeft } from './timer';

const CHANNEL = 'focus';
const ASKED_KEY = 'focus.asked.v1';
const MINUTE = 60_000;

// Shown on the Focus screen too: nothing else there makes a sound at the end of a session.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const idOf = ({ at }: Announcement) => `focus-${at}`;

async function isAllowed(channelName: string): Promise<boolean> {
  // Android asks for the permission only once a channel exists.
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: channelName,
      importance: AndroidImportance.HIGH,
    });
  }
  const { granted, canAskAgain } = await Notifications.getPermissionsAsync();
  // Asked once: Android would let the app ask again after a refusal.
  const asked = loadSaved(ASKED_KEY, (value) => value === true) ?? false;
  if (granted || asked || !canAskAgain) return granted;
  save(ASKED_KEY, true);
  return (await Notifications.requestPermissionsAsync()).granted;
}

const warn = (error: unknown) => console.warn('Notifications are not available', error);

/** Announces the end of sessions and breaks, even while the app is closed. It draws nothing. */
export function FocusNotifier() {
  const { timer } = useFocus();
  const words = useStrings().strings.focus;
  const router = useRouter();

  // Not cancelled when this is unmounted: that happens when the app is closed during a session.
  const latest = useRef<Announcement[]>([]);

  useEffect(() => {
    const planned = announcements(timer);
    const isPlanned = (one: Announcement) => latest.current.some(({ at }) => at === one.at);
    const before = latest.current;
    latest.current = planned;
    for (const announcement of before) {
      // One that is due now is on its way to the person.
      if (isPlanned(announcement) || announcement.at <= Date.now()) continue;
      Notifications.cancelScheduledNotificationAsync(idOf(announcement)).catch(warn);
    }
    if (planned.length === 0) return;

    const textOf = ({ then }: Announcement) => {
      if (then.clock.status === 'finished') return { title: words.finished, body: null };
      if (then.phase === 'focus')
        return {
          title: words.breakOver,
          body: words.whenReady(words.session(then.session, sessionsOf(then.mode))),
        };
      const minutes = Math.round(timeLeft(then, 0) / MINUTE);
      return { title: words.phases[then.phase], body: words.breathe(minutes) };
    };

    const schedule = async () => {
      if (!(await isAllowed(words.channel))) return;
      for (const announcement of planned) {
        if (!isPlanned(announcement) || announcement.at <= Date.now()) continue;
        await Notifications.scheduleNotificationAsync({
          identifier: idOf(announcement),
          content: textOf(announcement),
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: announcement.at,
            channelId: CHANNEL,
          },
        });
        // Cancelled while it was being scheduled.
        if (!isPlanned(announcement))
          await Notifications.cancelScheduledNotificationAsync(idOf(announcement));
      }
    };
    schedule().catch(warn);
  }, [timer, words]);

  useEffect(() => {
    const open = () => {
      router.navigate('/focus');
      Notifications.clearLastNotificationResponse();
    };
    // The press that started the app came before this listener.
    if (Notifications.getLastNotificationResponse()) open();
    const subscription = Notifications.addNotificationResponseReceivedListener(open);
    return () => subscription.remove();
  }, [router]);

  return null;
}
