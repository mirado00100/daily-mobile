import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { useColours } from '@/components/sky/scene-provider';
import { TextButton } from '@/components/text-button';
import { useNow } from '@/hooks/use-now';
import { useStrings } from '@/i18n';
import { space, text, touchTarget } from '@/theme';

import { addTime, summary } from './focus-log';
import { useFocus } from './focus-provider';
import { NAME_LENGTH } from './focus-state';
import { focusSpent } from './timer';

const MINUTE = 60_000;

/** Chooses what to work on, and shows the time it took. */
export function TasksScreen({ onDone }: { onDone: () => void }) {
  const colours = useColours();
  const insets = useSafeAreaInsets();
  const { strings } = useStrings();
  const { timer, task: current, tasks, log, chooseTask, addTask, removeTask } = useFocus();
  const now = useNow();
  const spent = focusSpent(timer, now);
  const { today, week, byTask } = summary(
    // The session in progress is shown, and only counted as a session once completed.
    spent ? addTime(log, current, { ...spent, completed: false }) : log,
    now,
  );

  const words = strings.focus.tasks;
  const onPanel = { color: colours.onPanel };
  const timeOf = (ms: number) => words.time(Math.round(ms / MINUTE));
  const withSessions = ({ ms, sessions }: typeof today) =>
    `${timeOf(ms)}, ${words.sessions(sessions)}`;

  let removed = 0;
  for (const [task, ms] of byTask) if (task !== null && !tasks.includes(task)) removed += ms;

  return (
    <View style={[styles.screen, { backgroundColor: colours.panel, paddingTop: insets.top }]}>
      <StatusBar style={colours.panelStatusBar} />
      <View style={styles.row}>
        <Text accessibilityRole="header" style={[text.title, onPanel]}>
          {words.title}
        </Text>
        <TextButton label={strings.done} colour={colours.onPanel} onPress={onDone} />
      </View>
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: insets.bottom + space.l }}
      >
        <NewTask
          onAdd={(name) => {
            addTask(name);
            onDone();
          }}
        />
        <View accessibilityRole="radiogroup">
          {[null, ...tasks].map((task) => {
            const name = task ?? words.none;
            const time = timeOf(byTask.get(task) ?? 0);
            const checked = task === current;
            return (
              <View
                key={task ?? ''}
                style={[styles.row, styles.line, { borderTopColor: colours.panelLine }]}
              >
                <Pressable
                  accessibilityRole="radio"
                  accessibilityState={{ checked }}
                  accessibilityLabel={`${name}, ${time}`}
                  onPress={() => {
                    chooseTask(task);
                    onDone();
                  }}
                  style={styles.task}
                >
                  <View style={styles.grow}>
                    <Text style={[text.strong, onPanel]}>{name}</Text>
                    <Text style={[text.small, { color: colours.panelSoft }]}>{time}</Text>
                  </View>
                  {checked && <Icon name="check" colour={colours.onPanel} />}
                </Pressable>
                {task !== null && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={words.remove(task)}
                    onPress={() => removeTask(task)}
                    style={styles.remove}
                  >
                    <Icon name="close" colour={colours.panelSoft} size={18} />
                  </Pressable>
                )}
              </View>
            );
          })}
        </View>
        <Text
          accessibilityRole="header"
          style={[text.medium, styles.label, { color: colours.panelSoft }]}
        >
          {words.spent}
        </Text>
        <Total name={words.today} value={withSessions(today)} />
        <Total name={words.week} value={withSessions(week)} />
        {removed > 0 && <Total name={words.removed} value={timeOf(removed)} />}
      </ScrollView>
    </View>
  );
}

function NewTask({ onAdd }: { onAdd: (name: string) => void }) {
  const colours = useColours();
  const { strings } = useStrings();
  const [name, setName] = useState('');
  const words = strings.focus.tasks;
  const empty = name.trim() === '';

  const add = () => {
    if (empty) return;
    onAdd(name);
    setName('');
  };

  return (
    <View style={[styles.field, { borderColor: colours.panelSoft }]}>
      <TextInput
        style={[text.body, styles.input, { color: colours.onPanel }]}
        accessibilityLabel={words.add}
        placeholder={words.add}
        placeholderTextColor={colours.panelSoft}
        selectionColor={colours.onPanel}
        value={name}
        onChangeText={setName}
        onSubmitEditing={add}
        maxLength={NAME_LENGTH}
        returnKeyType="done"
      />
      <TextButton label={words.confirm} colour={colours.onPanel} disabled={empty} onPress={add} />
    </View>
  );
}

function Total({ name, value }: { name: string; value: string }) {
  const colours = useColours();
  const { strings } = useStrings();
  return (
    <View
      accessible
      accessibilityLabel={strings.focus.tasks.total(name, value)}
      style={[styles.row, styles.line, { borderTopColor: colours.panelLine }]}
    >
      <Text style={[text.strong, { color: colours.onPanel }]}>{name}</Text>
      <Text style={[text.body, styles.value, { color: colours.onPanel }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  row: {
    minHeight: touchTarget + space.s,
    marginHorizontal: space.l,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.m,
  },
  line: { borderTopWidth: StyleSheet.hairlineWidth },
  grow: { flex: 1 },
  task: {
    flex: 1,
    minHeight: touchTarget,
    paddingVertical: space.s,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
  },
  remove: {
    width: touchTarget,
    height: touchTarget,
    marginRight: -space.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  field: {
    marginHorizontal: space.l,
    marginVertical: space.m,
    paddingHorizontal: space.m,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
    borderWidth: 1,
    borderRadius: touchTarget / 2,
  },
  input: { flex: 1, minWidth: 0, minHeight: touchTarget, padding: 0 },
  label: { marginHorizontal: space.l, paddingTop: space.xl, paddingBottom: space.s },
  value: { flexShrink: 1, textAlign: 'right', fontVariant: ['tabular-nums'] },
});
