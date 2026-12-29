import { settle, type Timer } from './timer';

/** Something that ends, and what the timer is then. */
export type Announcement = { at: number; then: Timer };

/** What will end if nobody touches the timer: the session, then the break that starts by itself. */
export function announcements(timer: Timer): Announcement[] {
  if (timer.clock.status !== 'running') return [];
  const at = timer.clock.endsAt;
  const then = settle(timer, at);
  return [{ at, then }, ...announcements(then)];
}
