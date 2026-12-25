import { CHECKOUTS } from './checkouts';
import { isValidScore } from './game';

// Appie: een pijl landt op het mikpunt plus normaal verdeelde ruis (Tibshirani e.a., 2011).
// Maten in mm volgens het officiële bord.
const ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
const BULLSEYE = 6.35;
const BULL = 15.9;
const TREBLE = [99, 107];
const DOUBLE = [162, 170];
const SEGMENT = Math.PI / 10;

function randNormal(mean: number, std: number): number {
  const u = 1 - Math.random();
  return mean + std * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random());
}

const spread = (avg: number) => Math.max(12, Math.min(55, 55 - avg * 0.42));

export function throwDart(target: string, sigma: number): string {
  let r = 0;
  let angle = 0;
  if (target !== 'D25') {
    angle = ORDER.indexOf(Number(target.slice(1))) * SEGMENT;
    r = target[0] === 'T' ? 103 : target[0] === 'D' ? 166 : 130;
  }
  const x = r * Math.sin(angle) + randNormal(0, sigma);
  const y = r * Math.cos(angle) + randNormal(0, sigma);
  const dist = Math.hypot(x, y);
  if (dist > DOUBLE[1]) return 'MIS';
  if (dist <= BULLSEYE) return 'D25';
  if (dist <= BULL) return 'S25';
  const num = ORDER[Math.round((Math.atan2(x, y) + 2 * Math.PI) / SEGMENT) % 20];
  if (dist >= TREBLE[0] && dist <= TREBLE[1]) return `T${num}`;
  if (dist >= DOUBLE[0]) return `D${num}`;
  return `S${num}`;
}

function valid(score: number): number {
  let v = Math.max(0, Math.min(180, Math.round(score)));
  while (!isValidScore(v)) v--;
  return v;
}

/** Wat Appie deze beurt gooit bij `remaining` punten en gemiddelde `avg`. */
export function cpuVisit(remaining: number, avg: number): number {
  const route = CHECKOUTS[remaining];
  if (route) {
    if (route.split(' ').every((dart) => throwDart(dart, spread(avg)) === dart)) return remaining;
    const roll = Math.random();
    if (roll < 0.22) return valid(remaining + 1 + Math.random() * 29); // bust
    if (roll < 0.55) return 0;
    return valid(Math.random() * (remaining - 2));
  }
  // Af en toe een uitschieter
  if (Math.random() < 0.06) return valid(Math.max(60, randNormal(Math.max(avg * 1.9, 100), 22)));
  return valid(randNormal(avg, Math.min(55, Math.max(10, avg * 0.45))));
}
