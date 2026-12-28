import { inZone, timeText } from '@/features/weather/clock';
import { useStrings } from '@/i18n';
import { formatWeekday } from '@/i18n/format-day';

const IN_UTC = /(Z|[+-]00:00)$/;

/** Writes times as read on a clock at the place. While its zone is unknown, as they were sent. */
export function useDateTimeText(timeZone: string | null) {
  const { language } = useStrings();

  const write = (time: string, withDay: boolean) => {
    // An empty zone is unknown to every phone: the offset written in the time is then used.
    const at = inZone(time, timeZone ?? '');
    const day = withDay ? `${formatWeekday(at.date, language)}, ` : '';
    const zone = timeZone === null && IN_UTC.test(time) ? ' UTC' : '';
    return `${day}${timeText(at, language)}${zone}`;
  };

  return {
    timeOf: (time: string) => write(time, false),
    dateTimeOf: (time: string) => write(time, true),
  };
}
