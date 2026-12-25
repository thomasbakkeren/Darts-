import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CHECKOUTS } from '../checkouts';
import { cpuVisit } from '../cpu';
import { average, isBust, isValidScore, LEGS_PER_SET, Match, Player, SETS_PER_MATCH, starter } from '../game';
import { Button, C, PLAYER_COLORS, rounded, shadow } from '../ui';

type Flash = { text: string; color: string };

export function Game(props: {
  match: Match;
  canUndo: boolean;
  onVisit: (score: number | 'bust') => void;
  onNextLeg: () => void;
  onUndo: () => void;
  onRules: () => void;
  onHome: () => void;
}) {
  const { match: m, onVisit } = props;
  const [input, setInput] = useState('');
  const [flash, setFlash] = useState<Flash | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useKeepAwake(undefined, { suppressDeactivateWarnings: true });
  useEffect(() => () => clearTimeout(flashTimer.current), []);

  const cpuTurn = m.phase === 'play' && m.cpuAvg !== null && m.active === 1;
  const remaining = m.scores[m.active];

  function visit(score: number | 'bust') {
    const bust = score === 'bust' || isBust(remaining, score);
    if (bust || score >= 100) {
      clearTimeout(flashTimer.current);
      setFlash(bust ? { text: 'BUST', color: C.red } : { text: String(score), color: score === 180 ? C.gold : C.blue });
      flashTimer.current = setTimeout(() => setFlash(null), 1100);
    }
    const won = !bust && score === remaining;
    const type = Haptics.NotificationFeedbackType;
    if (bust || won) Haptics.notificationAsync(won ? type.Success : type.Error).catch(() => {});
    setInput('');
    onVisit(score);
  }

  // `m` is na elke beurt een nieuw object, dus Appie gooit precies één keer per beurt.
  useEffect(() => {
    if (!cpuTurn || m.cpuAvg === null) return;
    const avg = m.cpuAvg;
    const timer = setTimeout(() => visit(cpuVisit(remaining, avg)), 1600);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [m, cpuTurn]);

  function press(key: string) {
    Haptics.selectionAsync().catch(() => {});
    if (key === '⌫') return setInput(input.slice(0, -1));
    if (input.length < 3) setInput(String(Number(input + key)));
  }

  const score = Number(input);
  const invalid = input !== '' && !isValidScore(score);
  const canEnter = input !== '' && !invalid;
  const route = CHECKOUTS[remaining];
  let hint = `${m.names[m.active]} is aan de beurt`;
  if (cpuTurn) hint = 'Appie gooit…';
  else if (route) hint = `Uitgooien: ${route.replace('D25', 'Bull').split(' ').join(' → ')}`;

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <IconButton icon="‹" label="Naar beginscherm" onPress={props.onHome} />
        <View style={styles.headerText}>
          <Text style={[rounded, styles.headerTitle]} maxFontSizeMultiplier={1.3}>
            {`Set ${m.setNum} · Leg ${m.leg}`}
          </Text>
          <Text style={styles.headerSub} maxFontSizeMultiplier={1.3}>
            {`${LEGS_PER_SET} legs per set · eerste met ${SETS_PER_MATCH} sets wint`}
          </Text>
        </View>
        <IconButton icon="?" label="Uitleg" onPress={props.onRules} />
      </View>

      <View style={styles.board}>
        <PlayerCard m={m} p={0} />
        <PlayerCard m={m} p={1} />
      </View>

      <View style={styles.middle}>
        <View style={styles.hint} accessibilityLiveRegion="polite">
          <Text style={[rounded, styles.hintText]} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.3}>
            {hint}
          </Text>
        </View>

        <View style={styles.inputRow}>
          <Text style={styles.inputLabel} maxFontSizeMultiplier={1.3}>
            {invalid ? 'Kan niet met 3 pijlen' : 'Score van 3 pijlen'}
          </Text>
          <Text style={[rounded, styles.inputValue, invalid && { color: C.red }]} maxFontSizeMultiplier={1.2}>
            {input || '–'}
          </Text>
        </View>
        {flash && (
          <View style={[styles.flash, { backgroundColor: flash.color }]} pointerEvents="none">
            <Text style={[rounded, styles.flashText]} allowFontScaling={false}>{flash.text}</Text>
          </View>
        )}
      </View>

      <View style={[styles.keys, cpuTurn && styles.disabled]}>
        {[['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9']].map((row) => (
          <View key={row[0]} style={styles.keyRow}>
            {row.map((k) => (
              <Key key={k} label={k} disabled={cpuTurn} onPress={() => press(k)} />
            ))}
          </View>
        ))}
        <View style={styles.keyRow}>
          <Key label="⌫" name="Wis cijfer" disabled={cpuTurn} onPress={() => press('⌫')} />
          <Key label="0" disabled={cpuTurn} onPress={() => press('0')} />
          <Key label="Bust" color={C.red} disabled={cpuTurn} onPress={() => visit('bust')} />
        </View>
        <View style={styles.keyRow}>
          <Key label="Herstel" name="Vorige beurt ongedaan maken" small disabled={!props.canUndo} onPress={() => { setInput(''); props.onUndo(); }} />
          <Key label="Invoeren" primary disabled={cpuTurn || !canEnter} onPress={() => visit(score)} />
        </View>
      </View>

      {m.phase !== 'play' && <Result {...props} />}
    </View>
  );
}

function PlayerCard({ m, p }: { m: Match; p: Player }) {
  const active = m.phase === 'play' && m.active === p;
  const color = PLAYER_COLORS[p];
  return (
    <View
      accessible
      accessibilityLabel={`${m.names[p]}${active ? ', aan de beurt' : ''}. Nog ${m.scores[p]}. ${m.sets[p]} sets, ${m.legs[p]} legs. ${m.last[p]}`}
      style={[styles.player, { borderColor: active ? color : 'transparent' }]}
    >
      <Text style={[rounded, styles.name, active && { color }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
        {m.names[p]}
      </Text>
      <Text style={[rounded, styles.score, active && { color }]} allowFontScaling={false}>{m.scores[p]}</Text>
      <Text style={styles.small} maxFontSizeMultiplier={1.2}>{m.last[p] || ' '}</Text>
      <Pips label="Sets" won={m.sets[p]} of={SETS_PER_MATCH} color={C.gold} />
      <Pips label="Legs" won={m.legs[p]} of={LEGS_PER_SET} color={color} />
      <Text style={[styles.small, styles.avg]} maxFontSizeMultiplier={1.2}>{`Gemiddelde ${average(m.stats[p])}`}</Text>
    </View>
  );
}

function Pips(props: { label: string; won: number; of: number; color: string }) {
  return (
    <View style={styles.pips}>
      <Text style={[styles.small, styles.pipLabel]} maxFontSizeMultiplier={1.2}>{props.label}</Text>
      {Array.from({ length: props.of }, (_, i) => (
        <View key={i} style={[styles.pip, i < props.won && { backgroundColor: props.color }]} />
      ))}
    </View>
  );
}

function Key(props: {
  label: string;
  name?: string;
  onPress: () => void;
  color?: string;
  primary?: boolean;
  small?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.name ?? props.label}
      accessibilityState={{ disabled: props.disabled }}
      disabled={props.disabled}
      onPress={props.onPress}
      style={({ pressed }) => [
        styles.key,
        props.primary && styles.keyPrimary,
        props.disabled && (props.primary || props.small) && styles.disabled,
        pressed && styles.keyPressed,
      ]}
    >
      <Text
        style={[
          rounded,
          { fontSize: props.label.length > 1 ? 18 : 26, color: props.primary ? '#fff' : (props.color ?? C.text) },
        ]}
        maxFontSizeMultiplier={1.2}
      >
        {props.label}
      </Text>
    </Pressable>
  );
}

function IconButton(props: { icon: string; label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={props.label} onPress={props.onPress} style={styles.icon}>
      <Text style={[rounded, styles.iconText]} allowFontScaling={false}>{props.icon}</Text>
    </Pressable>
  );
}

function Result(props: { match: Match; onNextLeg: () => void; onUndo: () => void; canUndo: boolean; onHome: () => void }) {
  const m = props.match;
  const w = m.winner ?? 0;
  const name = m.names[w];
  const standing = (pair: [number, number]) => `${m.names[0]} ${pair[0]} – ${pair[1]} ${m.names[1]}`;
  const newSet = m.phase === 'set';
  const next = m.names[starter(m.first, m.setNum + (newSet ? 1 : 0), newSet ? 1 : m.leg + 1)];
  const isMatch = m.phase === 'match';
  const thing = isMatch ? 'de wedstrijd' : newSet ? `set ${m.setNum}` : `leg ${m.leg}`;

  return (
    <View style={styles.overlay} accessibilityViewIsModal>
      <View style={styles.result}>
        <Text style={styles.resultEmoji}>{isMatch ? '🏆' : '🎯'}</Text>
        <Text style={[rounded, styles.resultTitle, { color: PLAYER_COLORS[w] }]} accessibilityRole="header">
          {`${name} wint ${thing}!`}
        </Text>
        <Text style={styles.resultText}>{`Sets: ${standing(m.sets)}`}</Text>
        {m.phase === 'leg' && <Text style={styles.resultText}>{`Legs: ${standing(m.legs)}`}</Text>}
        {isMatch ? (
          m.stats.map((s, p) => (
            <Text key={p} style={styles.resultText}>
              {`${m.names[p]}: gemiddelde ${average(s)}, hoogste beurt ${s.high}`}
            </Text>
          ))
        ) : (
          <Text style={styles.resultText}>{`${next} begint de volgende ${newSet ? 'set' : 'leg'}.`}</Text>
        )}
        <Button
          style={styles.resultButton}
          label={isMatch ? 'Nieuwe wedstrijd' : newSet ? 'Volgende set' : 'Volgende leg'}
          onPress={isMatch ? props.onHome : props.onNextLeg}
        />
        {props.canUndo && <Button kind="plain" label="Laatste beurt herstellen" onPress={props.onUndo} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 12, paddingVertical: 8, gap: 8 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerText: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: 18, color: C.text },
  headerSub: { fontSize: 13, color: C.muted, textAlign: 'center' },
  icon: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
  iconText: { fontSize: 22, color: C.text },
  board: { flexDirection: 'row', gap: 10 },
  player: { flex: 1, backgroundColor: C.card, borderRadius: 20, borderWidth: 3, padding: 11, ...shadow },
  name: { fontSize: 17, color: C.muted },
  score: { fontSize: 54, lineHeight: 60, color: C.text, fontVariant: ['tabular-nums'] },
  small: { fontSize: 13, color: C.muted },
  avg: { marginTop: 5 },
  pips: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 },
  pipLabel: { minWidth: 34 },
  pip: { width: 11, height: 11, borderRadius: 6, backgroundColor: C.line },
  hint: { backgroundColor: '#E4EDFF', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 9, alignItems: 'center' },
  hintText: { fontSize: 17, color: C.blue },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: C.card,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 5,
  },
  inputLabel: { fontSize: 15, color: C.muted },
  inputValue: { fontSize: 30, color: C.blue, fontVariant: ['tabular-nums'] },
  keys: { flex: 1, gap: 8, maxHeight: 400 },
  keyRow: { flex: 1, flexDirection: 'row', gap: 8, minHeight: 44 },
  key: { flex: 1, borderRadius: 16, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center', ...shadow },
  keyPrimary: { flex: 2, backgroundColor: C.blue },
  keyPressed: { opacity: 0.6 },
  disabled: { opacity: 0.4 },
  middle: { gap: 8 },
  flash: { ...StyleSheet.absoluteFill, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  flashText: { fontSize: 60, lineHeight: 70, color: '#fff' },
  overlay: { ...StyleSheet.absoluteFill, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', padding: 20 },
  result: { width: '100%', maxWidth: 420, gap: 10 },
  resultEmoji: { fontSize: 64, textAlign: 'center' },
  resultTitle: { fontSize: 32, textAlign: 'center' },
  resultText: { fontSize: 17, color: C.muted, textAlign: 'center' },
  resultButton: { marginTop: 18 },
});
