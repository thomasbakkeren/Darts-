import assert from 'node:assert/strict';
import test from 'node:test';
import { CHECKOUTS } from './checkouts';
import { cpuVisit, throwDart } from './cpu';
import { isBust, isValidScore, Match, newMatch, nextLeg, playVisit, Setup, undoIndex } from './game';

const setup: Setup = { startScore: 501, names: ['A', 'B'], cpuAvg: null, first: 0 };

/** Laat speler p de huidige leg winnen; de ander gooit steeds 0. */
function winLeg(m: Match, p: 0 | 1): Match {
  while (m.phase === 'play') {
    const left = m.scores[p];
    m = playVisit(m, m.active !== p ? 0 : CHECKOUTS[left] ? left : left > 230 ? 180 : left - 40);
  }
  return m;
}

test('checkoutroutes kloppen en eindigen op een bestaande dubbel', () => {
  assert.equal(Object.keys(CHECKOUTS).length, 162);
  for (const [score, route] of Object.entries(CHECKOUTS)) {
    const darts = route.split(' ');
    const sum = darts.reduce((n, d) => {
      const num = Number(d.slice(1));
      assert.ok((num >= 1 && num <= 20) || d === 'D25', `${score}: ${d}`);
      return n + num * { S: 1, D: 2, T: 3 }[d[0] as 'S' | 'D' | 'T'];
    }, 0);
    assert.equal(sum, Number(score));
    assert.ok(darts.length <= 3 && darts.at(-1)![0] === 'D');
  }
});

test('bustregels', () => {
  assert.ok(isBust(40, 41));
  assert.ok(isBust(40, 39));
  assert.ok(!isBust(40, 38));
  assert.ok(!isBust(40, 40));
  assert.ok(isBust(159, 159));
  assert.ok(!isBust(170, 170));
});

test('bust laat de score staan, telt drie pijlen en geeft de beurt door', () => {
  const m = playVisit({ ...newMatch(setup), scores: [32, 501] }, 33);
  assert.deepEqual(m.scores, [32, 501]);
  assert.equal(m.active, 1);
  assert.deepEqual(m.stats[0], { darts: 3, total: 0, high: 0 });
});

test('ongeldige scores worden genegeerd', () => {
  const m = newMatch(setup);
  for (const v of [-1, 179, 181, 1.5, NaN]) assert.equal(playVisit(m, v), m);
});

for (const startScore of [501, 301] as const) {
  test(`${startScore}: twee legs is een set, drie sets is de wedstrijd`, () => {
    let m = newMatch({ ...setup, startScore });
    for (let set = 1; set <= 3; set++) {
      assert.deepEqual(m.scores, [startScore, startScore]);
      m = winLeg(m, 0);
      assert.equal(m.phase, 'leg');
      m = winLeg(nextLeg(m), 0);
      assert.equal(m.sets[0], set);
      assert.equal(m.phase, set === 3 ? 'match' : 'set');
      if (set < 3) m = nextLeg(m);
    }
    assert.equal(m.winner, 0);
    assert.equal(nextLeg(m), m);
    assert.equal(playVisit(m, 60), m);
  });
}

test('langste wedstrijd eindigt 3-2 in sets, beginner wisselt steeds', () => {
  let m = newMatch(setup);
  const starters: number[] = [];
  for (const p of [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0] as const) {
    if (m.phase !== 'play') m = nextLeg(m);
    starters.push(m.active);
    m = winLeg(m, p);
  }
  assert.deepEqual(m.sets, [3, 2]);
  assert.equal(m.phase, 'match');
  assert.deepEqual(starters.slice(0, 6), [0, 1, 0, 1, 0, 1]);
});

test('ongedaan maken gaat tegen Appie terug naar de speler', () => {
  const a = newMatch({ ...setup, cpuAvg: 45 });
  const b = playVisit(a, 60);
  assert.equal(undoIndex([a, b]), 0);
  assert.equal(undoIndex([b]), -1);
  assert.equal(undoIndex([newMatch(setup), playVisit(newMatch(setup), 60)]), 1);
});

test('Appie gooit altijd geldig en maakt legs uit', () => {
  for (const avg of [30, 45, 60, 85]) {
    for (let left = 2; left <= 501; left++) {
      for (let i = 0; i < 20; i++) assert.ok(isValidScore(cpuVisit(left, avg)));
    }
    let m = newMatch(setup);
    for (let i = 0; i < 20000 && m.phase === 'play'; i++) m = playVisit(m, cpuVisit(m.scores[m.active], avg));
    assert.equal(m.phase, 'leg');
  }
  for (const t of ['T20', 'D25', 'D6', 'S11']) assert.equal(throwDart(t, 0), t);
});
