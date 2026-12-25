import AsyncStorage from '@react-native-async-storage/async-storage';
import { Match, Setup } from './game';

const KEY = 'darts-v1';

/** Lopende wedstrijd (laatste element is de huidige stand) en de laatst gebruikte opzet. */
export type Saved = { states: Match[]; setup: Setup | null };

export async function load(): Promise<Saved> {
  try {
    const saved = JSON.parse((await AsyncStorage.getItem(KEY)) ?? 'null');
    if (Array.isArray(saved?.states)) return { states: saved.states, setup: saved.setup ?? null };
  } catch (e) {
    console.warn('Laden van opgeslagen wedstrijd mislukt', e);
  }
  return { states: [], setup: null };
}

export function save(saved: Saved): void {
  AsyncStorage.setItem(KEY, JSON.stringify(saved)).catch((e) => console.warn('Opslaan mislukt', e));
}
