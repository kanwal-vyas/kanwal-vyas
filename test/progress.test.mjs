import { test } from 'node:test';
import assert from 'node:assert/strict';
import { progressStats, languageShare, windowFor, niceTicks } from '../src/stats.mjs';

// 1 Jan 2026 is a Thursday.
const snapshot = {
  snapshot: '2026-01-07',
  days: [
    ['2025-12-31', 5],
    ['2026-01-01', 2],
    ['2026-01-02', 3],
    ['2026-01-03', 0],
    ['2026-01-04', 4],
    ['2026-01-05', 4],
    ['2026-01-06', 4],
    ['2026-01-07', 0],
  ],
  repos: [
    { name: 'old', created: '2025-09-01' },
    { name: 'new', created: '2026-01-02' },
  ],
};
const WINDOW = { from: '2026-01-01', to: '2026-01-07' };

test('windowFor covers the 365 days ending on the snapshot date', () => {
  assert.deepEqual(windowFor('2026-12-22'), { from: '2025-12-23', to: '2026-12-22' });
});

test('windowFor counts a leap day as one of the 365', () => {
  assert.deepEqual(windowFor('2028-03-01'), { from: '2027-03-03', to: '2028-03-01' });
});

test('niceTicks steps by 1, 2 or 5 and stays at five ticks or fewer', () => {
  assert.deepEqual(niceTicks(700), [0, 200, 400, 600]);
  assert.deepEqual(niceTicks(882), [0, 200, 400, 600, 800]);
  assert.deepEqual(niceTicks(1500), [0, 500, 1000]);
  assert.deepEqual(niceTicks(60), [0, 20, 40]);
});

test('progressStats counts only days inside the window', () => {
  const s = progressStats(snapshot, WINDOW);
  assert.equal(s.total, 17);
  assert.equal(s.activeDays, 5);
  assert.equal(s.days.length, 7);
  assert.equal(s.newRepos.length, 1);
  assert.equal(s.newRepos[0].name, 'new');
});

test('progressStats finds the longest run of active days', () => {
  const { streak } = progressStats(snapshot, WINDOW);
  assert.deepEqual(streak, { length: 3, start: '2026-01-04', end: '2026-01-06' });
});

test('progressStats picks the first busiest day as the peak', () => {
  assert.deepEqual(progressStats(snapshot, WINDOW).peak, { date: '2026-01-04', count: 4 });
});

test('progressStats keeps a running total that ends at the year total', () => {
  const { cumulative, total } = progressStats(snapshot, WINDOW);
  assert.deepEqual(
    cumulative.map(([, n]) => n),
    [2, 5, 5, 9, 13, 17, 17],
  );
  assert.equal(cumulative.at(-1)[1], total);
});

test('progressStats sums contributions by weekday, Monday first', () => {
  assert.deepEqual(progressStats(snapshot, WINDOW).weekdays, [4, 4, 0, 2, 3, 0, 4]);
});

test('progressStats sets colour levels at the quartiles of active days', () => {
  assert.deepEqual(progressStats(snapshot, WINDOW).thresholds, [3, 4, 4]);
});

test('languageShare ranks languages and folds the tail into Other', () => {
  const share = languageShare({ CSS: 50, JavaScript: 600, HTML: 30, Python: 300, Java: 20 }, 3);
  assert.deepEqual(share, [
    ['JavaScript', 60],
    ['Python', 30],
    ['CSS', 5],
    ['Other', 5],
  ]);
});

test('languageShare leaves out Other when nothing is folded', () => {
  assert.deepEqual(languageShare({ Python: 1, Go: 3 }, 5), [
    ['Go', 75],
    ['Python', 25],
  ]);
});
