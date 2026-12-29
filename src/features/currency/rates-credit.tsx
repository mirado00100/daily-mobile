import { Link } from '@/components/link';
import { useStrings } from '@/i18n';
import { formatDay } from '@/i18n/format-day';

import type { Rates } from './rates-api';

/** Goes inside a text, whose style it takes. */
export function RatesCredit({ rates }: { rates: Rates }) {
  const { language, strings } = useStrings();
  const words = strings.currency;
  return (
    <>
      {words.ratesOf(formatDay(rates.date, language))} {words.source}{' '}
      <Link label={rates.source.name} url={rates.source.url} />
    </>
  );
}
