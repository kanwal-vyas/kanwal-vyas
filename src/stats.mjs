// Pure numbers behind the progress cards, computed from the src/data/progress.json snapshot.

const DAY = 86400000;
const weekdayMondayFirst = (date) => (new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7;
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);

// The rolling year the charts cover: the 365 days ending on the snapshot date, as GitHub's own calendar does.
export function windowFor(to, days = 365) {
  return { from: iso(Date.parse(`${to}T00:00:00Z`) - (days - 1) * DAY), to };
}

// Axis ticks from zero in steps of 1, 2 or 5 times a power of ten, at most five of them.
export function niceTicks(max) {
  const top = Math.max(max, 1);
  for (let p = 1; ; p *= 10) {
    for (const m of [1, 2, 5]) {
      const step = m * p;
      if (Math.floor((top - 1) / step) <= 4) {
        return Array.from({ length: Math.floor((top - 1) / step) + 1 }, (_, i) => i * step);
      }
    }
  }
}

export function progressStats(snapshot, { from, to }) {
  const inWindow = (date) => date >= from && date <= to;
  const days = snapshot.days.filter(([date]) => inWindow(date));

  let running = 0;
  const cumulative = days.map(([date, n]) => [date, (running += n)]);

  let streak = { length: 0, start: null, end: null };
  let runStart = null;
  let run = 0;
  for (const [date, n] of days) {
    if (n > 0) {
      run += 1;
      if (run === 1) runStart = date;
      if (run > streak.length) streak = { length: run, start: runStart, end: date };
    } else {
      run = 0;
    }
  }

  const peak = days.reduce((best, [date, n]) => (n > best.count ? { date, count: n } : best), { date: null, count: 0 });

  const weekdays = [0, 0, 0, 0, 0, 0, 0];
  for (const [date, n] of days) weekdays[weekdayMondayFirst(date)] += n;

  // Colour levels split the active days into quartiles, as GitHub's own calendar does.
  const active = days.map(([, n]) => n).filter((n) => n > 0).sort((a, b) => a - b);
  const at = (p) => active[Math.floor(p * (active.length - 1))] ?? 0;
  const thresholds = [at(0.25), at(0.5), at(0.75)];

  return {
    from,
    to,
    days,
    total: running,
    activeDays: active.length,
    streak,
    peak,
    cumulative,
    weekdays,
    thresholds,
    newRepos: snapshot.repos.filter((r) => inWindow(r.created)),
  };
}

// Level 0 is an empty day; 1 to 4 climb through the quartile thresholds.
export function levelOf(count, [q1, q2, q3]) {
  if (count <= 0) return 0;
  if (count <= q1) return 1;
  if (count <= q2) return 2;
  if (count <= q3) return 3;
  return 4;
}

// Percent of code by language, largest first; anything past `top` folds into Other.
export function languageShare(languages, top) {
  const ranked = Object.entries(languages).sort(([, a], [, b]) => b - a);
  const total = ranked.reduce((sum, [, bytes]) => sum + bytes, 0);
  const pct = (bytes) => Math.round((bytes / total) * 1000) / 10;
  const shown = ranked.slice(0, top).map(([name, bytes]) => [name, pct(bytes)]);
  const rest = ranked.slice(top).reduce((sum, [, bytes]) => sum + bytes, 0);
  return rest > 0 ? [...shown, ['Other', pct(rest)]] : shown;
}
