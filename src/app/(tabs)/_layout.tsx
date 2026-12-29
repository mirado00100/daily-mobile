import { NativeTabs } from 'expo-router/native-tabs';

import { useColours } from '@/components/sky/scene-provider';
import { useFocus } from '@/features/focus/focus-provider';
import { useStrings } from '@/i18n';
import { text } from '@/theme';

export default function TabsLayout() {
  const colours = useColours();
  const { strings } = useStrings();
  const { dark } = useFocus();
  const { fontFamily } = text.strong;

  return (
    <NativeTabs
      hidden={dark}
      backgroundColor={colours.tabs}
      indicatorColor={colours.accent}
      iconColor={{ default: colours.onPanel, selected: colours.onAccent }}
      labelStyle={{
        default: { color: colours.onPanel, fontFamily },
        selected: { color: colours.onPanel, fontFamily },
      }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>{strings.tabs.today}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="house" md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="weather">
        <NativeTabs.Trigger.Label>{strings.tabs.weather}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="cloud.sun" md="partly_cloudy_day" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="currency">
        <NativeTabs.Trigger.Label>{strings.tabs.currency}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="arrow.left.arrow.right" md="currency_exchange" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="focus">
        <NativeTabs.Trigger.Label>{strings.tabs.focus}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="timer" md="timer" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
