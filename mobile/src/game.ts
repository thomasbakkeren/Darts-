import { CHECKOUTS } from './checkouts';

export const LEGS_PER_SET = 2;
export const SETS_PER_MATCH = 3;

export type Player = 0 | 1;
export type Pair<T> = [T, T];
export type StartScore = 501 | 301;
export type Stats = { darts: number; total: number; high: number };

export type Setup = {
  startScore: StartScore;
  names: Pair<string>;
  /** Gemiddelde van Appie per 3 pijlen, of null bij twee echte spelers. */
  cpuAvg: number | null;
  first: Player;
};

export type Match = Setup & {
  setNum: number;
  leg: number;
  sets: Pair<number>;
  legs: Pair<number>;
  scores: Pair<number>;
  active: Player;
  stats: Pair<Stats>;
  last: Pair<string>;
  /** 'play' = er wordt gegooid; anders is zojuist een leg, set of wedstrijd gewonnen. */
  phase: 'play' | 'leg' | 'set' | 'match';
  winner: Player | null;
};

const IMPOSSIBLE = [163, 166, 169, 172, 173, 175, 176, 178, 179];

export const isValidScore = (v: number) =>
  Number.isInteger(v) && v >= 0 && v <= 180 && !IMPOSSIBLE.includes(v);

export const other = (p: Player): Player => (p === 0 ? 1 : 0);

function replace<T>(pair: Pair<T>, p: Player, value: T): Pair<T> {
  return p === 0 ? [value, pair[1]] : [pair[0], value];
}

/** De beginner wisselt elke leg, en de beginner van leg 1 wisselt elke set. */
export function starter(first: Player, setNum: number, leg: number): Player {
  return ((first + setNum - 1 + leg - 1) % 2) as Player;
}

export function newMatch(setup: Setup): Match {
  return {
    ...setup,
    setNum: 1,
    leg: 1,
    sets: [0, 0],
    legs: [0, 0],
    scores: [setup.startScore, setup.startScore],
    active: setup.first,
    stats: [{ darts: 0, total: 0, high: 0 }, { darts: 0, total: 0, high: 0 }],
    last: ['', ''],
    phase: 'play',
    winner: null,
  };
}

/** Onder nul, precies 1 over, of op nul zonder mogelijke dubbel-uitgooi. */
export function isBust(remaining: number, score: number): boolean {
  const left = remaining - score;
  return left < 0 || left === 1 || (left === 0 && !CHECKOUTS[score]);
}

/** Verwerkt één beurt van drie pijlen. `score` is 'bust' bij de bust-knop. */
export function playVisit(m: Match, score: number | 'bust'): Match {
  if (m.phase !== 'play') return m;
  if (score !== 'bust' && !isValidScore(score)) return m;

  const p = m.active;
  const s = m.stats[p];
  if (score === 'bust' || isBust(m.scores[p], score)) {
    return {
      ...m,
      stats: replace(m.stats, p, { ...s, darts: s.darts + 3 }),
      last: replace(m.last, p, 'Bust'),
      active: other(p),
    };
  }

  const left = m.scores[p] - score;
  const next: Match = {
    ...m,
    scores: replace(m.scores, p, left),
    stats: replace(m.stats, p, {
      darts: s.darts + 3,
      total: s.total + score,
      high: Math.max(s.high, score),
    }),
    last: replace(m.last, p, `Laatste: ${score}`),
  };
  if (left > 0) return { ...next, active: other(p) };

  next.winner = p;
  next.legs = replace(m.legs, p, m.legs[p] + 1);
  next.phase = 'leg';
  if (next.legs[p] === LEGS_PER_SET) {
    next.sets = replace(m.sets, p, m.sets[p] + 1);
    next.phase = next.sets[p] === SETS_PER_MATCH ? 'match' : 'set';
  }
  return next;
}

/** Start de volgende leg of set na een gewonnen leg of set. */
export function nextLeg(m: Match): Match {
  if (m.phase !== 'leg' && m.phase !== 'set') return m;
  const newSet = m.phase === 'set';
  const setNum = m.setNum + (newSet ? 1 : 0);
  const leg = newSet ? 1 : m.leg + 1;
  return {
    ...m,
    setNum,
    leg,
    legs: newSet ? [0, 0] : m.legs,
    scores: [m.startScore, m.startScore],
    active: starter(m.first, setNum, leg),
    last: ['', ''],
    phase: 'play',
    winner: null,
  };
}

/**
 * Index in `past` waar 'ongedaan maken' naartoe gaat, of -1. Tegen Appie gaan we
 * terug tot jouw eigen beurt; anders zou Appie meteen opnieuw gooien.
 */
export function undoIndex(past: Match[]): number {
  for (let i = past.length - 1; i >= 0; i--) {
    const m = past[i];
    if (m.phase === 'play' && (m.cpuAvg === null || m.active === 0)) return i;
  }
  return -1;
}

export const average = (s: Stats) => (s.darts ? ((s.total / s.darts) * 3).toFixed(1).replace('.', ',') : '–');
