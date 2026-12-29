import { countAlerts, type AlertStatus } from '@/features/alerts/alert-status';
import { useStrings } from '@/i18n';

import { Row } from './row';

export function AlertRow({ status, onPress }: { status: AlertStatus; onPress: () => void }) {
  const { strings } = useStrings();
  const { today, alerts } = strings;

  switch (status.kind) {
    case 'active': {
      const [first] = status.alerts;
      const others = countAlerts(status.alerts) - 1;
      const details = [
        others > 0 && today.otherAlerts(others),
        // Another alert may have been published since.
        status.outdated && today.oldCheck,
      ].filter(Boolean);
      return (
        <Row
          important
          icon="warning"
          label={today.alert(first?.event ?? '')}
          detail={details.join(' · ') || undefined}
          onPress={onPress}
        />
      );
    }
    case 'none':
      return <Row icon="check" label={today.noAlert} onPress={onPress} />;
    case 'elsewhere':
      return <Row icon="question" label={today.alertsElsewhere} onPress={onPress} />;
    case 'checking':
      return <Row icon="question" label={alerts.checking} onPress={onPress} />;
    case 'unknown':
      return <Row icon="question" label={alerts.unknown} onPress={onPress} />;
  }
}
