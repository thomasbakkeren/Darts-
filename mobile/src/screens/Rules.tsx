import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, C, Card, rounded } from '../ui';

const STEPS = [
  { title: 'Win een leg', body: 'Je begint op 501 of 301 en gooit terug naar precies 0. Je laatste pijl moet een dubbel of de bullseye zijn.' },
  { title: '2 legs = 1 set', body: 'Wie als eerste 2 legs wint, wint de set. Daarna begint er een nieuwe set.' },
  { title: '3 sets = gewonnen', body: 'Wie als eerste 3 sets wint, wint de wedstrijd.' },
];

/** Uitleg: startscherm van de app, en tijdens het spel te openen met het vraagteken. */
export function Rules(props: {
  nextLabel: string;
  onNext: () => void;
  resume?: { label: string; onPress: () => void };
}) {
  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.emoji}>🎯</Text>
        <Text style={[rounded, styles.title]} accessibilityRole="header">
          Wie het eerst 3 sets wint, wint de wedstrijd
        </Text>
        <Card style={styles.card}>
          {STEPS.map((s, i) => (
            <View key={s.title} style={styles.step}>
              <View style={styles.num}>
                <Text style={[rounded, styles.numText]} allowFontScaling={false}>{i + 1}</Text>
              </View>
              <View style={styles.stepBody}>
                <Text style={[rounded, styles.stepTitle]}>{s.title}</Text>
                <Text style={styles.text}>{s.body}</Text>
              </View>
            </View>
          ))}
        </Card>
        <Card>
          <Text style={[rounded, styles.stepTitle]}>Wat is een bust?</Text>
          <Text style={styles.text}>
            Gooi je meer dan je nog nodig hebt, houd je 1 punt over, of kom je op 0 zonder dubbel? Dan telt je beurt
            niet en blijft je score staan.
          </Text>
        </Card>
      </ScrollView>
      <View style={styles.footer}>
        {props.resume && <Button label={props.resume.label} onPress={props.resume.onPress} />}
        <Button label={props.nextLabel} kind={props.resume ? 'plain' : 'primary'} onPress={props.onNext} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, gap: 16 },
  emoji: { fontSize: 48, textAlign: 'center' },
  title: { fontSize: 27, lineHeight: 33, textAlign: 'center', color: C.text, marginBottom: 4 },
  card: { gap: 18 },
  step: { flexDirection: 'row', gap: 14 },
  num: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center' },
  numText: { color: '#fff', fontSize: 17 },
  stepBody: { flex: 1 },
  stepTitle: { fontSize: 18, color: C.text, marginBottom: 3 },
  text: { fontSize: 16, lineHeight: 22, color: C.muted },
  footer: { paddingHorizontal: 20, paddingVertical: 12, gap: 10 },
});
