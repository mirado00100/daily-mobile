import { Linking, StyleSheet, Text } from 'react-native';

/** A link to a website, inside a text. */
export function Link({ label, url }: { label: string; url: string }) {
  return (
    <Text accessibilityRole="link" style={styles.link} onPress={() => Linking.openURL(url)}>
      {label}
    </Text>
  );
}

const styles = StyleSheet.create({ link: { textDecorationLine: 'underline' } });
