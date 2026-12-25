import { ReactNode } from 'react';
import { Platform, Pressable, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';

export const C = {
  blue: '#1D4ED8',
  purple: '#AF52DE',
  red: '#D70015',
  gold: '#FF9F0A',
  bg: '#F2F2F7',
  card: '#FFFFFF',
  line: '#D9D9E0',
  text: '#1C1C1E',
  muted: '#6C6C70',
};

export const PLAYER_COLORS = [C.blue, C.purple] as const;

export const rounded: TextStyle = {
  fontFamily: Platform.select({ ios: 'ui-rounded', web: 'ui-rounded, system-ui, sans-serif' }),
  fontWeight: '700',
};

export const shadow: ViewStyle = { boxShadow: '0 4px 14px rgba(0,0,0,0.08)' };

export function Button(props: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'plain';
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const primary = props.kind !== 'plain';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={props.onPress}
      style={({ pressed }) => [
        styles.button,
        primary ? { backgroundColor: props.color ?? C.blue } : styles.plain,
        pressed && styles.pressed,
        props.style,
      ]}
    >
      <Text style={[rounded, styles.buttonText, { color: primary ? '#fff' : C.text }]}>{props.label}</Text>
    </Pressable>
  );
}

/** Rij met keuzes waarvan er precies één actief is. */
export function Choice<T extends string | number>(props: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View style={styles.choice} accessibilityRole="radiogroup">
      {props.options.map((o) => {
        const on = o.value === props.value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => props.onChange(o.value)}
            style={[styles.option, on && styles.optionOn]}
          >
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[rounded, styles.optionText, { color: on ? '#fff' : C.text }]}
            >
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Card(props: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, props.style]}>{props.children}</View>;
}

const styles = StyleSheet.create({
  button: { minHeight: 54, borderRadius: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  plain: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line },
  pressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
  buttonText: { fontSize: 18 },
  choice: { flexDirection: 'row', gap: 8 },
  option: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.line,
  },
  optionOn: { backgroundColor: C.blue, borderColor: C.blue },
  optionText: { fontSize: 16 },
  card: { backgroundColor: C.card, borderRadius: 20, padding: 18, ...shadow },
});
