// Section 04: progress charts drawn from the public GitHub snapshot in src/data/progress.json.
// They always cover the 12 months up to the snapshot, so a refresh on any day redraws them correctly.
// Refresh: `npm run data`, then `npm run build` (the scheduled workflow does both).

import { readFileSync } from 'node:fs';
import { Canvas } from './lib/svg.mjs';
import { WIDTH as W, MARGIN as M } from './tokens.mjs';
import { progressStats, levelOf, languageShare, windowFor, niceTicks } from './stats.mjs';

const SNAPSHOT = JSON.parse(readFileSync(new URL('./data/progress.json', import.meta.url), 'utf8'));
const STATS = progressStats(SNAPSHOT, windowFor(SNAPSHOT.snapshot));

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEKDAYS_FULL = ['Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays', 'Sundays'];
const DAY = 86400000;
const PERIOD = 'last 12 months';
const utc = (date) => Date.parse(`${date}T00:00:00Z`);
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const dayMonth = (date) => `${Number(date.slice(8, 10))} ${MONTHS[Number(date.slice(5, 7)) - 1]}`;
const listOf = (items) =>
  items.length < 3 ? items.join(' and ') : `${items.slice(0, -1).join(', ')}, and ${items.at(-1)}`;

// First day of every month that starts inside the window.
function monthStarts(from, to) {
  const out = [];
  let y = Number(from.slice(0, 4));
  let m = Number(from.slice(5, 7)) - 1;
  for (;;) {
    const date = `${y}-${String(m + 1).padStart(2, '0')}-01`;
    if (date > to) return out;
    if (date >= from) out.push({ date, month: m });
    m = (m + 1) % 12;
    if (m === 0) y += 1;
  }
}

// Repos named on the climb chart, by the project they hold. Labels sit left of their dot,
// except where the y-axis is in the way. Repos made later still get a dot, just no name.
const REPO_LABELS = {
  'Academic-Resource-Hub': { text: 'Academic Resource Hub', side: 'right' },
  'hh-goa-2026': { text: 'Hacker House Goa', side: 'left' },
  'agentic-fraud-investigation': { text: 'AEGIS + NIRIKSHA', side: 'left' },
  VoxPlan: { text: 'VoxPlan', side: 'left' },
};
const INTERNSHIP = { from: '2026-07-01', to: '2026-08-31', label: 'Asite internship' };

// Calendar ramps, one hue: brighter is busier on dark, darker is busier on light.
// Checked with the dataviz palette validator against each card surface.
const RAMP = {
  dark: ['#164E63', '#0E7490', '#06B6D4', '#67E8F9'],
  light: ['#38BDD8', '#0A97B5', '#08718A', '#0B4B5C'],
};

// Many rounded squares as one path: each is an inset square with a round-joined stroke of the
// same colour, and each step is a relative move from the last square's corner. Far smaller than
// one element per day; group opacity keeps the stroke and fill from doubling up.
function squares(points, size, color, attrs = '') {
  if (!points.length) return '';
  const inner = +(size - 3).toFixed(2);
  const f = (v) => +v.toFixed(2);
  let d = '';
  let prev = null;
  for (const [x, y] of points) {
    d += prev ? `m${f(x - prev[0])} ${f(y - prev[1])}` : `M${f(x + 1.5)} ${f(y + 1.5)}`;
    d += `h${inner}v${inner}h-${inner}z`;
    prev = [x, y];
  }
  return `<path ${attrs} d="${d}" fill="${color}" stroke="${color}" stroke-width="3" stroke-linejoin="round"/>`;
}

const eyebrow = (c, t, str, x, y = 44) => c.text(str, { x, y, size: 11.5, weight: 600, fill: t.t3, tracking: 2 });

// ---------- 1. contribution calendar ----------

function calendar(t) {
  const c = new Canvas(t, 'pc');
  const s = STATS;
  const ramp = RAMP[t.name];
  const gx = 74;
  const gy = 186;
  // Weeks run Monday to Sunday, matching the weekday chart.
  const start = utc(s.from) - ((new Date(utc(s.from)).getUTCDay() + 6) % 7) * DAY;
  const cols = Math.floor((utc(s.to) - start) / DAY / 7) + 1;
  const pitch = Math.min(13, (W - M - gx + 2) / cols);
  const size = pitch - 2;
  const pos = (date) => {
    const d = (utc(date) - start) / DAY;
    return [+(gx + Math.floor(d / 7) * pitch).toFixed(2), gy + (d % 7) * pitch];
  };
  const gridBottom = gy + 7 * pitch - 2;
  const noteY = gridBottom + 28;
  const emptyOpacity = t.name === 'dark' ? 0.07 : 0.06;

  // Notes for the busiest day and the longest run, placed so they never leave the card or collide.
  const note = { size: 12, weight: 500 };
  const notes = [];
  let peakY = noteY;
  let peakBox = null;
  if (s.peak.count > 0) {
    const text = `busiest day: ${s.peak.count} on ${dayMonth(s.peak.date)}`;
    const [px] = pos(s.peak.date);
    const lead = px + size / 2;
    const w = c.measure(text, note);
    // ends just past its leader line, slid right if that would cross the left margin
    const right = Math.min(Math.max(lead + 6, M + w), W - M);
    peakBox = [right - w, right];
    notes.push({ kind: 'peak', text, lead, x: right, anchor: 'end' });
  }
  if (s.streak.length > 1) {
    const text = `${s.streak.length}-day streak, ${dayMonth(s.streak.start)} to ${dayMonth(s.streak.end)}`;
    const [sx] = pos(s.streak.start);
    const [ex] = pos(s.streak.end);
    const w = c.measure(text, note);
    // starts under the streak, slid left if that would cross the right margin
    const left = Math.max(Math.min(sx, W - M - w), M);
    const box = [left, left + w];
    notes.push({ kind: 'streak', text, sx, ex, x: left, anchor: 'start' });
    if (peakBox && peakBox[0] < box[1] + 12 && box[0] < peakBox[1] + 12) peakY = noteY + 16;
  }
  const h = 350 + (peakY - noteY);

  const byLevel = [[], [], [], [], []];
  for (const [date, n] of s.days) byLevel[levelOf(n, s.thresholds)].push(pos(date));
  const blur = c.uid('bl');
  c.def(`<filter id="${blur}" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="3"/></filter>`);
  const cells =
    squares(byLevel[0], size, t.edge, `opacity="${emptyOpacity}"`) +
    // the busiest days glow softly on dark
    (t.name === 'dark' ? squares(byLevel[4], size, ramp[3], `class="glow" filter="url(#${blur})"`) : '') +
    ramp.map((col, i) => squares(byLevel[i + 1], size, col)).join('');

  let lastLabelEnd = -Infinity;
  const months = monthStarts(s.from, s.to)
    .map(({ date, month }) => {
      const [x] = pos(date);
      const w = c.measure(MONTHS[month], { size: 11, weight: 500 });
      if (x < lastLabelEnd + 6 || x + w > W - M) return '';
      lastLabelEnd = x + w;
      return c.text(MONTHS[month], { x, y: gy - 9, size: 11, weight: 500, fill: t.t3 });
    })
    .join('');
  const weekdays = [0, 2, 4]
    .map((r) => c.text(WEEKDAYS[r], { x: gx - 8, y: gy + r * pitch + 9.5, size: 10.5, weight: 500, fill: t.t3, anchor: 'end' }))
    .join('');

  const streakLine = c.gradient([t.cyan, t.violet], { y2: 0 });
  const annotations = notes
    .map((n) => {
      if (n.kind === 'streak') {
        const w = +(n.ex + size - n.sx).toFixed(2);
        return (
          `<rect class="glow" x="${n.sx}" y="${gridBottom + 7}" width="${w}" height="6" rx="3" fill="${streakLine}" filter="url(#${blur})"/>` +
          `<rect x="${n.sx}" y="${gridBottom + 8}" width="${w}" height="4" rx="2" fill="${streakLine}"/>` +
          c.text(n.text, { x: n.x, y: noteY, ...note, fill: t.t2, anchor: n.anchor })
        );
      }
      const [px, py] = pos(s.peak.date);
      return (
        `<rect class="pulse" x="${px - 2.5}" y="${py - 2.5}" width="${size + 5}" height="${size + 5}" rx="4" fill="none" stroke="${t.t1}" stroke-width="1.5"/>` +
        `<path d="M${n.lead} ${py + size + 3}V${peakY - 10}" stroke="${t.t3}" stroke-width="1"/>` +
        c.text(n.text, { x: n.x, y: peakY, ...note, fill: t.t2, anchor: n.anchor })
      );
    })
    .join('');

  // Headline numbers.
  const tiles = [
    ['cyan', String(s.total), '', 'contributions'],
    ['violet', String(s.activeDays), '', 'days with commits'],
    ['pink', String(s.streak.length), s.streak.length === 1 ? ' day' : ' days', 'longest streak'],
    ['amber', String(s.newRepos.length), '', 'new public repos'],
  ];
  const tw = (W - 2 * M - 3 * 12) / 4;
  const tileSvg = tiles
    .map(([col, value, unit, label], i) => {
      const x = M + i * (tw + 12);
      const y = 60;
      const vw = c.measure(value, { size: 28, weight: 700, tracking: -0.6 });
      return (
        c.glassRect(x, y, tw, 78, 12) +
        `<rect x="${x + 14}" y="${y + 13}" width="22" height="3" rx="1.5" fill="${t[col]}"/>` +
        c.text(value, { x: x + 14, y: y + 48, size: 28, weight: 700, fill: t.t1, tracking: -0.6 }) +
        (unit ? c.text(unit, { x: x + 14 + vw, y: y + 48, size: 15, weight: 600, fill: t.t2 }) : '') +
        c.text(label, { x: x + 14, y: y + 67, size: 12, weight: 500, fill: t.t2 })
      );
    })
    .join('');

  // Legend and provenance.
  const ly = h - 22;
  const legendCells = ['empty', ...ramp];
  const lx = W - M - 30 - legendCells.length * 13;
  const legend =
    c.text('less', { x: lx - 6, y: ly, size: 11, weight: 500, fill: t.t3, anchor: 'end' }) +
    legendCells
      .map((col, i) =>
        col === 'empty'
          ? squares([[lx + i * 13, ly - 9.5]], 11, t.edge, `opacity="${emptyOpacity}"`)
          : squares([[lx + i * 13, ly - 9.5]], 11, col),
      )
      .join('') +
    c.text('more', { x: lx + legendCells.length * 13 + 4, y: ly, size: 11, weight: 500, fill: t.t3 });
  const source = c.text('public GitHub contributions', { x: M, y: ly, size: 11, weight: 500, fill: t.t3 });

  const parts = [`${s.total} contributions across ${s.activeDays} days`];
  if (s.streak.length > 1) parts.push(`longest streak ${s.streak.length} days (${dayMonth(s.streak.start)} to ${dayMonth(s.streak.end)})`);
  if (s.peak.count > 0) parts.push(`busiest day ${s.peak.count} on ${dayMonth(s.peak.date)}`);
  parts.push(`${s.newRepos.length} new public repos`);

  return c.render({
    w: W,
    h,
    title: `Contribution calendar for the ${PERIOD}: ${parts.join(', ')}.`,
    orbs: (c) => c.orb(720, 20, 260, 100, 3, 'dr2', -1) + c.orb(90, h, 260, 110, 1, 'dr1', -4),
    streaks: (c) => c.streak(24, 220, 'st'),
    body: () => eyebrow(c, t, 'CONTRIBUTION CALENDAR', M) + tileSvg + months + weekdays + cells + annotations + legend + source,
  });
}

// ---------- 2. the climb: running total with repos marked ----------

function climb(t) {
  const c = new Canvas(t, 'pk');
  const s = STATS;
  const h = 372;
  const x0 = 88;
  const x1 = W - M;
  const yTop = 146;
  const yBot = 322;
  const ticks = niceTicks(s.total * 1.12 || 10);
  const step = ticks[1] ?? ticks[0] + 1;
  const yMax = Math.max(s.total * 1.12, ticks.at(-1) + step / 2);
  const span = (utc(s.to) - utc(s.from)) / DAY;
  const X = (date) => +(x0 + ((utc(date) - utc(s.from)) / DAY / span) * (x1 - x0)).toFixed(1);
  const Y = (v) => +(yBot - (v / yMax) * (yBot - yTop)).toFixed(1);
  const totalOn = new Map(s.cumulative);

  // Flat stretches only need their ends.
  const pts = s.cumulative.filter(([, v], i, a) => i === 0 || i === a.length - 1 || v !== a[i - 1][1] || v !== a[i + 1][1]);
  const line = 'M' + pts.map(([d, v]) => `${X(d)} ${Y(v)}`).join('L');
  const [lastDate, lastValue] = s.cumulative.at(-1);
  const area = `${line}L${X(lastDate)} ${yBot}L${x0} ${yBot}Z`;

  const grid = ticks
    .map(
      (v) =>
        `<path d="M${x0} ${Y(v)}H${x1}" stroke="${t.edge}" stroke-opacity="${v ? 0.08 : 0.18}"/>` +
        c.text(String(v), { x: x0 - 10, y: Y(v) + 4, size: 11, family: 'mono', weight: 400, fill: t.t3, anchor: 'end' }),
    )
    .join('');
  const months = monthStarts(s.from, s.to)
    .map(({ date, month }) => {
      const mid = X(iso(utc(date) + 14 * DAY));
      const half = c.measure(MONTHS[month], { size: 11, weight: 500 }) / 2;
      if (mid - half < x0 - 4 || mid + half > x1 + 4) return '';
      return c.text(MONTHS[month], { x: mid, y: yBot + 20, size: 11, weight: 500, fill: t.t3, anchor: 'middle' });
    })
    .join('');

  // The internship months, shaded behind the curve while they are inside the window.
  let band = '';
  const bandFrom = INTERNSHIP.from > s.from ? INTERNSHIP.from : s.from;
  const bandTo = INTERNSHIP.to < s.to ? INTERNSHIP.to : s.to;
  if (bandFrom <= bandTo) {
    const bx0 = X(bandFrom);
    const bx1 = X(bandTo);
    band = `<rect x="${bx0}" y="${yTop - 6}" width="${(bx1 - bx0).toFixed(1)}" height="${yBot - yTop + 6}" rx="6" fill="${t.amber}" fill-opacity="${t.name === 'dark' ? 0.08 : 0.09}"/>`;
    if (bx1 - bx0 > c.measure(INTERNSHIP.label, { size: 11, weight: 600 }) + 8) {
      band += c.text(INTERNSHIP.label, { x: (bx0 + bx1) / 2, y: yTop + 10, size: 11, weight: 600, fill: t.t2, anchor: 'middle' });
    }
  }

  const fade = c.uid('fa');
  c.def(
    `<linearGradient id="${fade}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.violet}" stop-opacity="${t.name === 'dark' ? 0.34 : 0.2}"/>` +
      `<stop offset="1" stop-color="${t.violet}" stop-opacity="0"/></linearGradient>`,
  );
  const stroke = c.gradient([t.cyan, t.violet], { y2: 0 });
  const blur = c.uid('bl');
  c.def(`<filter id="${blur}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="2.5"/></filter>`);
  const curve =
    `<path d="${area}" fill="url(#${fade})"/>` +
    `<path d="${line}" fill="none" stroke="${stroke}" stroke-width="2.25" stroke-linejoin="round" stroke-linecap="round"/>` +
    // a bright spark keeps running up the curve
    `<path class="cm" d="${line}" pathLength="1000" fill="none" stroke="${t.pink}" stroke-width="5" stroke-linecap="round" stroke-dasharray="50 950" filter="url(#${blur})"/>` +
    `<path class="cm" d="${line}" pathLength="1000" fill="none" stroke="${t.pink}" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="50 950"/>`;

  // One dot per new repo; repos made the same day stack upwards.
  const sameDay = new Map();
  let dots = '';
  let labels = '';
  const named = [];
  for (const r of s.newRepos) {
    const k = sameDay.get(r.created) ?? 0;
    sameDay.set(r.created, k + 1);
    const x = X(r.created);
    const y = Y(totalOn.get(r.created) ?? 0) - k * 11;
    dots += `<circle cx="${x}" cy="${y}" r="4.5" fill="${t.amber}" stroke="${t.card}" stroke-width="2"/>`;
    const label = REPO_LABELS[r.name];
    if (label) {
      named.push(label.text);
      const right = label.side === 'right';
      labels += c.text(label.text, { x: right ? x + 8 : x - 10, y: y - (right ? 24 : 6), size: 12, weight: 600, fill: t.t1, anchor: right ? 'start' : 'end' });
    }
  }
  const end =
    `<circle class="pulse" cx="${X(lastDate)}" cy="${Y(lastValue)}" r="9" fill="${t.violet}" fill-opacity=".25"/>` +
    `<circle cx="${X(lastDate)}" cy="${Y(lastValue)}" r="4" fill="${t.violet}" stroke="${t.card}" stroke-width="2"/>` +
    c.text(String(lastValue), { x: X(lastDate) - 12, y: Y(lastValue) + 4, size: 14, weight: 700, fill: t.t1, anchor: 'end' });

  // Headline: the first half of the window against the whole of it.
  const halfway = s.cumulative[Math.floor(s.cumulative.length / 2) - 1]?.[1] ?? 0;
  const endMonth = MONTHS_FULL[Number(s.to.slice(5, 7)) - 1];
  const headline = `${halfway} in the first six months. ${lastValue} by ${endMonth}.`;
  const legend =
    `<circle cx="${W - M - 120}" cy="40" r="4.5" fill="${t.amber}" stroke="${t.card}" stroke-width="2"/>` +
    c.text('new public repo', { x: W - M, y: 44, size: 11.5, weight: 500, fill: t.t2, anchor: 'end' });

  return c.render({
    w: W,
    h,
    title:
      `Running total of public contributions over the ${PERIOD}: ${halfway} in the first six months, ${lastValue} by ${dayMonth(lastDate)}. ` +
      (band ? 'The July and August 2026 internship at Asite is shaded. ' : '') +
      `Dots mark ${s.newRepos.length} new public repos` +
      (named.length ? `, including ${listOf(named.map((n) => n.replace(' + ', ' and ')))}.` : '.'),
    orbs: (c) => c.orb(110, 30, 240, 100, 0, 'dr3', -2) + c.orb(700, h, 280, 120, 2, 'dr1', -5),
    body: () =>
      eyebrow(c, t, 'THE CLIMB', M) +
      legend +
      c.text(headline, { x: M, y: 80, size: 26, weight: 700, fill: t.t1, tracking: -0.5 }) +
      c.text('Running total of my public contributions.', { x: M, y: 106, size: 15, weight: 500, fill: t.t2 }) +
      band +
      grid +
      curve +
      dots +
      labels +
      end +
      months,
  });
}

// ---------- 3. languages and weekly rhythm ----------

function mix(t) {
  const c = new Canvas(t, 'pm');
  const s = STATS;
  const h = 286;
  const mid = W / 2;
  const share = languageShare(SNAPSHOT.languages, 5);

  // Left: ranked bars against a full 100% track.
  const trackX = 176;
  const trackW = 150;
  const valueX = mid - 24;
  const rows = share
    .map(([name, pct], i) => {
      const y = 104 + i * 27;
      const w = Math.max(4, (pct / 100) * trackW);
      return (
        c.text(name, { x: M, y, size: 13, weight: 500, fill: t.t1 }) +
        `<rect x="${trackX}" y="${y - 8}" width="${trackW}" height="8" rx="4" fill="${t.edge}" fill-opacity="${t.name === 'dark' ? 0.08 : 0.07}"/>` +
        `<rect x="${trackX}" y="${y - 8}" width="${w.toFixed(1)}" height="8" rx="4" fill="${name === 'Other' ? t.t3 : t.violet}"/>` +
        c.text(`${pct.toFixed(1)}%`, { x: valueX, y, size: 12, family: 'mono', weight: 400, fill: t.t2, anchor: 'end' })
      );
    })
    .join('');

  // Right: weekday columns, the busiest day picked out.
  const left = mid + 24;
  const slot = (W - M - left) / 7;
  const base = 222;
  const maxH = 108;
  const top = Math.max(...s.weekdays);
  const busiest = s.weekdays.indexOf(top);
  const quietest = s.weekdays.indexOf(Math.min(...s.weekdays));
  const hot = c.gradient([t.violet, t.cyan], { x2: 0, y2: 1 });
  const blur = c.uid('bl');
  c.def(`<filter id="${blur}" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="4"/></filter>`);
  const cols = s.weekdays
    .map((n, i) => {
      const bw = 22;
      const x = left + i * slot + (slot - bw) / 2;
      const bh = Math.max(2, (n / (top || 1)) * maxH);
      const y = base - bh;
      // rounded top, square base on the axis
      const d = `M${x} ${base}V${(y + 4).toFixed(1)}Q${x} ${y.toFixed(1)} ${x + 4} ${y.toFixed(1)}H${x + bw - 4}Q${x + bw} ${y.toFixed(1)} ${x + bw} ${(y + 4).toFixed(1)}V${base}Z`;
      const isTop = top > 0 && i === busiest;
      return (
        (isTop && t.name === 'dark' ? `<path class="glow" d="${d}" fill="${t.cyan}" filter="url(#${blur})"/>` : '') +
        `<path d="${d}" fill="${isTop ? hot : t.t3}" fill-opacity="${isTop ? 1 : 0.5}"/>` +
        (isTop ? c.text(String(n), { x: x + bw / 2, y: y - 8, size: 13, weight: 700, fill: t.t1, anchor: 'middle' }) : '') +
        c.text(WEEKDAYS[i], { x: x + bw / 2, y: base + 18, size: 11, weight: isTop ? 700 : 500, fill: isTop ? t.t1 : t.t3, anchor: 'middle' })
      );
    })
    .join('');
  const axis = `<path d="M${left} ${base}H${W - M}" stroke="${t.edge}" stroke-opacity=".18"/>`;

  return c.render({
    w: W,
    h,
    title:
      `Share of code in my public repos by bytes: ${share.map(([n, p]) => `${n} ${p}%`).join(', ')}. ` +
      `Contributions by weekday over the ${PERIOD}: ${s.weekdays.map((n, i) => `${WEEKDAYS[i]} ${n}`).join(', ')}.`,
    orbs: (c) => c.orb(200, h, 260, 100, 1, 'dr2', -3) + c.orb(640, 0, 240, 100, 3, 'dr3', -6),
    body: () =>
      `<path d="M${mid} 34V${h - 34}" stroke="${t.edge}" stroke-opacity=".1"/>` +
      eyebrow(c, t, 'WHAT I WRITE', M) +
      c.text('share of code across my public repos', { x: M, y: 66, size: 13, weight: 500, fill: t.t2 }) +
      rows +
      c.text('by bytes, as GitHub counts languages', { x: M, y: h - 24, size: 11, weight: 500, fill: t.t3 }) +
      eyebrow(c, t, 'WHEN I SHIP', left) +
      c.text('contributions by weekday', { x: left, y: 66, size: 13, weight: 500, fill: t.t2 }) +
      axis +
      cols +
      (top > 0
        ? c.text(`busiest on ${WEEKDAYS_FULL[busiest]}, quietest on ${WEEKDAYS_FULL[quietest]}`, { x: left, y: h - 24, size: 11, weight: 500, fill: t.t3 })
        : ''),
  });
}

export function progressCards(t) {
  return {
    'progress/calendar': calendar(t),
    'progress/climb': climb(t),
    'progress/mix': mix(t),
  };
}
