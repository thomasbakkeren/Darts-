import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Match, newMatch, nextLeg, playVisit, undoIndex } from './src/game';
import { Game } from './src/screens/Game';
import { NewGame } from './src/screens/NewGame';
import { Rules } from './src/screens/Rules';
import { load, save, Saved } from './src/storage';
import { C } from './src/ui';

SplashScreen.preventAutoHideAsync().catch(() => {});

const MAX_STATES = 50;

export default function App() {
  const [saved, setSaved] = useState<Saved | null>(null);
  const [screen, setScreen] = useState<'intro' | 'new' | 'game' | 'help'>('intro');

  useEffect(() => {
    load().then((s) => {
      setSaved(s);
      SplashScreen.hideAsync().catch(() => {});
    });
  }, []);

  useEffect(() => {
    if (saved) save(saved);
  }, [saved]);

  if (!saved) return null;

  const { states } = saved;
  const match = states.at(-1);
  const undoTo = undoIndex(states.slice(0, -1));

  const advance = (step: (m: Match) => Match) =>
    setSaved((s) => {
      const current = s?.states.at(-1);
      if (!s || !current) return s;
      const next = step(current);
      return next === current ? s : { ...s, states: [...s.states, next].slice(-MAX_STATES) };
    });

  let content;
  if (screen === 'new') {
    content = (
      <NewGame
        initial={saved.setup}
        onBack={() => setScreen('intro')}
        onStart={(setup) => {
          setSaved({ setup, states: [newMatch(setup)] });
          setScreen('game');
        }}
      />
    );
  } else if (screen === 'game' && match) {
    content = (
      <Game
        match={match}
        canUndo={undoTo >= 0}
        onVisit={(score) => advance((m) => playVisit(m, score))}
        onNextLeg={() => advance(nextLeg)}
        onUndo={() => setSaved({ ...saved, states: states.slice(0, undoTo + 1) })}
        onRules={() => setScreen('help')}
        onHome={() => setScreen(match.phase === 'match' ? 'new' : 'intro')}
      />
    );
  } else if (screen === 'help') {
    content = <Rules nextLabel="Terug naar de wedstrijd" onNext={() => setScreen('game')} />;
  } else {
    const unfinished = match && match.phase !== 'match';
    content = (
      <Rules
        nextLabel="Nieuwe wedstrijd"
        onNext={() => setScreen('new')}
        resume={
          unfinished
            ? { label: `Verder met ${match.names[0]} – ${match.names[1]}`, onPress: () => setScreen('game') }
            : undefined
        }
      />
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SafeAreaView style={styles.app}>{content}</SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({ app: { flex: 1, backgroundColor: C.bg } });
