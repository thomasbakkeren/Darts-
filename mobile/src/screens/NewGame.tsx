import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Setup } from '../game';
import { Button, C, Choice, rounded } from '../ui';

const LEVELS = [
  { value: 30, label: 'Beginner' },
  { value: 45, label: 'Gemiddeld' },
  { value: 60, label: 'Goed' },
  { value: 85, label: 'Pro' },
];

/** `initial` is de vorige opzet, zodat je namen niet opnieuw hoeft in te vullen. */
export function NewGame(props: { initial: Setup | null; onStart: (setup: Setup) => void; onBack: () => void }) {
  const last = props.initial;
  const [startScore, setStartScore] = useState(last?.startScore ?? 501);
  const [vsCpu, setVsCpu] = useState(last ? last.cpuAvg !== null : false);
  const [level, setLevel] = useState(last?.cpuAvg ?? 45);
  const [name1, setName1] = useState(last?.names[0] ?? '');
  const [name2, setName2] = useState(last && last.cpuAvg === null ? last.names[1] : '');
  const [first, setFirst] = useState(last?.first ?? 0);

  const n1 = name1.trim() || 'Speler 1';
  const n2 = vsCpu ? 'Appie' : name2.trim() || 'Speler 2';

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled">
        <Text style={[rounded, styles.title]} accessibilityRole="header">Nieuwe wedstrijd</Text>

        <Text style={styles.label}>Beginscore</Text>
        <Choice
          options={[{ value: 501, label: '501' }, { value: 301, label: '301' }]}
          value={startScore}
          onChange={setStartScore}
        />

        <Text style={styles.label}>Tegenstander</Text>
        <Choice
          options={[{ value: 'human', label: '2 spelers' }, { value: 'cpu', label: 'Tegen Appie 🤖' }]}
          value={vsCpu ? 'cpu' : 'human'}
          onChange={(v) => setVsCpu(v === 'cpu')}
        />

        {vsCpu && (
          <>
            <Text style={styles.label}>Niveau van Appie</Text>
            <Choice options={LEVELS} value={level} onChange={setLevel} />
          </>
        )}

        <Text style={styles.label}>{vsCpu ? 'Jouw naam' : 'Namen'}</Text>
        <Name value={name1} onChange={setName1} placeholder="Speler 1" />
        {!vsCpu && <Name value={name2} onChange={setName2} placeholder="Speler 2" />}

        <Text style={styles.label}>Wie gooit eerst?</Text>
        <Choice options={[{ value: 0, label: n1 }, { value: 1, label: n2 }]} value={first} onChange={setFirst} />
      </ScrollView>
      <View style={styles.footer}>
        <Button label="Terug" kind="plain" onPress={props.onBack} />
        <Button
          label="Start wedstrijd"
          style={styles.start}
          onPress={() =>
            props.onStart({
              startScore: startScore === 301 ? 301 : 501,
              names: [n1, n2],
              cpuAvg: vsCpu ? level : null,
              first: first === 1 ? 1 : 0,
            })
          }
        />
      </View>
    </View>
  );
}

function Name(props: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <TextInput
      value={props.value}
      onChangeText={props.onChange}
      placeholder={props.placeholder}
      accessibilityLabel={`Naam ${props.placeholder}`}
      placeholderTextColor={C.muted}
      maxLength={12}
      autoCorrect={false}
      returnKeyType="done"
      style={styles.input}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, gap: 8 },
  title: { fontSize: 27, color: C.text },
  label: { fontSize: 15, color: C.muted, marginTop: 14 },
  input: {
    minHeight: 50,
    borderRadius: 14,
    paddingHorizontal: 16,
    fontSize: 18,
    color: C.text,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.line,
  },
  footer: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingVertical: 12 },
  start: { flex: 1 },
});
