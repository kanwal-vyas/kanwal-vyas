import { Canvas } from './lib/svg.mjs';
import { lotusPanel, PANEL } from './lotus.mjs';
import { progressCards } from './progress.mjs';
import { WIDTH as W, WIDE, MARGIN as M } from './tokens.mjs';
import { HERO, WHOAMI, STATUS, HEADINGS, PROJECTS, INTERNSHIP, TOOLKIT, FOOTER } from './content.mjs';

const color = (t, name) => t[name] ?? name;

// Header: a tall lotus specimen on the left; name, interests and a terminal on the right.
function hero(t) {
  const c = new Canvas(t, 'h');
  const pad = 24;
  const lotusW = PANEL.w;
  const rx = pad + lotusW + 24; // right column start
  const HW = WIDE;
  const rw = HW - rx - pad;
  // The lotus panel has a fixed size, so it sets the height; the terminal sits on the bottom edge.
  const h = PANEL.h + 2 * pad;
  const lineH = 24;
  const termH = 46 + WHOAMI.length * lineH + 18;
  const termY = h - pad - termH;
  const mono = { size: 13, family: 'mono', weight: 400 };
  // Drifting colour glows. Drawn behind the card and again over the lotus image, so the colour
  // keeps moving across the artwork too; both copies share classes and delays, so they stay in sync.
  const glow = (c, op) =>
    c.orb(rx + 120, 20, 260, 100, 1, 'dr2', -2, op) +
    c.orb(HW - 40, h - 40, 220, 110, 3, 'dr3', -4, op) +
    c.orb(150, h, 220, 120, 2, 'dr1', 0, op) +
    c.orb(110, 70, 190, 120, 0, 'dr3', -1, op);
  // Pastel tints barely register on the white light-mode artwork, so that copy runs stronger.
  const overImage = t.name === 'light' ? 0.75 : t.orbOpacity;
  return c.render({
    w: HW,
    h,
    title:
      `${HERO.name}. ${HERO.tagline}. A glass-like translucent lotus artwork with floating bubbles and specimen notes, glints twinkling on it, beside a terminal: ` +
      'whoami: Kanwal Vyas, cybersecurity at RRU, data science at IIT Madras; into graphs, evidence trails and code that shows its work. ' +
      'ls ./work: fraud-graphs, forensics, retrieval, crime-data, apis. cat now.txt: semester 6, two degrees, one very full calendar.',
    orbs: (c) => glow(c),
    streaks: (c) => c.streak(36, 240, 'st') + c.streak(h - 30, 300, 'st2'),
    body: (c) => {
      const pills = c.pillRow(rx, 128, HERO.interests.map(([l, k]) => [l, color(t, k)]), { maxX: HW - pad, size: 14, h: 30, gap: 8, rowGap: 8 });
      let term =
        c.glassRect(rx, termY, rw, termH, 12) +
        [t.red, t.amber, t.green].map((col, i) => `<circle cx="${rx + 18 + i * 16}" cy="${termY + 18}" r="5" fill="${col}" opacity=".9"/>`).join('') +
        c.text('peregr1ne: ~', { x: rx + rw / 2, y: termY + 22, size: 12, family: 'mono', weight: 500, fill: t.t3, anchor: 'middle' }) +
        `<line x1="${rx}" y1="${termY + 34}" x2="${rx + rw}" y2="${termY + 34}" stroke="${t.edge}" stroke-opacity="${t.edgeOpacity}"/>`;
      WHOAMI.forEach((ln, i) => {
        const y = termY + 56 + i * lineH;
        const x0 = rx + 16;
        if (ln.cmd) {
          term += c.text('$', { ...mono, x: x0, y, weight: 500, fill: t.green }) + c.text(ln.cmd, { ...mono, x: x0 + 16, y, weight: 500, fill: t.t1 });
        } else if (ln.dirs) {
          let x = x0;
          for (const [d, k] of ln.dirs) {
            const r = c.run(d, { ...mono, x, y, fill: color(t, k) });
            term += r.svg;
            x += r.width + 12;
          }
        } else {
          term += c.text(ln.out, { ...mono, x: x0, y, fill: t.t2 });
        }
      });
      const last = WHOAMI[WHOAMI.length - 1].out;
      const lastY = termY + 56 + (WHOAMI.length - 1) * lineH;
      term += `<rect class="blink" x="${rx + 16 + c.measure(last, mono) + 6}" y="${lastY - 12}" width="8" height="15" fill="${t.cyan}"/>`;
      return (
        lotusPanel(c, t, { x: pad, y: pad, w: lotusW, h: h - 2 * pad, glow: glow(c, overImage) }) +
        c.text(HERO.name, { x: rx - 1, y: 80, size: 50, family: 'tradewinds', weight: 400, fill: t.t1 }) +
        c.text(HERO.tagline, { x: rx, y: 112, size: 16, weight: 500, fill: t.t2 }) +
        pills.svg +
        term
      );
    },
  });
}

function button(t, label, hue) {
  const c = new Canvas(t, 'b');
  const size = 17;
  const w = Math.round(c.measure(label, { size, weight: 600 }) + 84);
  const col = color(t, hue);
  return c.render({
    w,
    h: 56,
    frame: false,
    title: label,
    body: (c) =>
      `<rect class="glow" x="6" y="8" width="${w - 12}" height="40" rx="20" fill="${col}"/>` +
      `<rect x="4" y="4" width="${w - 8}" height="48" rx="24" fill="${t.card}" stroke="${col}" stroke-opacity=".65" stroke-width="1.5"/>` +
      `<circle cx="30" cy="28" r="9" fill="none" stroke="${col}" stroke-width="1.5" opacity=".55"/><circle cx="30" cy="28" r="4" fill="${col}"/>` +
      c.text(label, { x: 48, y: 34, size, weight: 600, fill: t.t1 }),
  });
}

// The status grid gets its own warm palette so it reads as a separate block from the cool project cards.
const WARM = {
  dark: { card: '#100C0B', orbs: ['#F97316', '#E11D48', '#F59E0B', '#DB2777'], accent: '#FB923C', glow: 0.22 },
  light: { card: '#FCF8F4', orbs: ['#FDBA74', '#FDA4AF', '#FCD34D', '#F9A8D4'], accent: '#C2410C', glow: 0.5 },
};

// A thin line in the status grid's warm colours, fading out at both ends. It marks where the
// header ends and the footer begins, so it stays static and quiet.
const DIVIDER = {
  dark: ['#F59E0B', '#F97316', '#E11D48', '#DB2777'],
  light: ['#D97706', '#EA580C', '#E11D48', '#DB2777'],
};

function divider(t) {
  const c = new Canvas(t, 'dv');
  const h = 24;
  const cols = DIVIDER[t.name];
  const id = c.uid('dg');
  const stops =
    `<stop offset="0" stop-color="${cols[0]}" stop-opacity="0"/>` +
    cols.map((col, i) => `<stop offset="${0.12 + (i * 0.76) / (cols.length - 1)}" stop-color="${col}"/>`).join('') +
    `<stop offset="1" stop-color="${cols[cols.length - 1]}" stop-opacity="0"/>`;
  c.def(`<linearGradient id="${id}">${stops}</linearGradient>`);
  return c.render({
    w: WIDE,
    h,
    frame: false,
    title: 'divider',
    body: () =>
      `<rect x="0" y="${h / 2 - 4}" width="${WIDE}" height="8" rx="4" fill="url(#${id})" opacity="${t.name === 'dark' ? 0.14 : 0.1}"/>` +
      `<rect x="0" y="${h / 2 - 0.75}" width="${WIDE}" height="1.5" rx=".75" fill="url(#${id})" opacity=".9"/>`,
  });
}

function status(base) {
  const t = { ...base, ...WARM[base.name] };
  const c = new Canvas(t, 's');
  const cols = 3;
  const padX = 28;
  const padY = 10;
  const cw = (W - 2 * padX) / cols;
  const inset = 20; // text indent from a column's hairline
  const lineH = 17;
  const rowsOf = [];
  for (let i = 0; i < STATUS.length; i += cols) rowsOf.push(STATUS.slice(i, i + cols));
  // Each row is as tall as its longest entry, so short rows stay compact.
  const rowH = rowsOf.map((row) => 72 + Math.max(...row.map((s) => s.lines.length)) * lineH);
  const h = padY * 2 + rowH.reduce((a, b) => a + b, 0);
  const hair = (x1, y1, x2, y2) =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${t.edge}" stroke-opacity="${t.name === 'dark' ? 0.1 : 0.12}"/>`;
  let y = padY;
  let body = '';
  rowsOf.forEach((row, r) => {
    if (r > 0) body += hair(padX, y, W - padX, y);
    row.forEach((s, i) => {
      const colX = padX + i * cw;
      if (i > 0) body += hair(colX, y + 18, colX, y + rowH[r] - 18);
      const x = i === 0 ? colX : colX + inset;
      body +=
        c.text(s.eyebrow, { x, y: y + 26, size: 10, weight: 600, fill: t.accent, tracking: 1.6 }) +
        c.text(s.title, { x, y: y + 48, size: 15.5, weight: 600, fill: t.t1 }) +
        s.lines.map((ln, j) => c.text(ln, { x, y: y + 67 + j * lineH, size: 12, weight: 500, fill: t.t2 })).join('');
    });
    y += rowH[r];
  });
  return c.render({
    w: W,
    h,
    title: STATUS.map((s) => `${s.eyebrow.toLowerCase()}: ${s.title}, ${s.lines.join(', ')}`).join('. ') + '.',
    // One slow, faint glow keeps the block warm without competing with the text.
    orbs: (c) => c.orb(W - 120, 0, 300, 110, 0, 'dr1', -3, t.glow),
    body,
  });
}

// Section titles are numbered banners so each part of the page has a clear start.
function heading(t, key) {
  const c = new Canvas(t, `hd${key}`);
  const keys = Object.keys(HEADINGS);
  const { text } = HEADINGS[key];
  const num = String(keys.indexOf(key) + 1).padStart(2, '0');
  const h = 64;
  const band = c.gradient([t.cyan, t.violet, t.pink], { y2: 0 });
  return c.render({
    w: W,
    h,
    frame: false,
    title: `Section ${num}: ${text}`,
    body: (c) => {
      const numW = 64;
      return (
        `<rect x="1" y="1" width="${W - 2}" height="${h - 2}" rx="14" fill="${t.card}"/>` +
        `<rect x="1" y="1" width="${W - 2}" height="${h - 2}" rx="14" fill="${band}" fill-opacity="${t.name === 'dark' ? 0.1 : 0.08}" stroke="${band}" stroke-opacity=".55" stroke-width="1.5"/>` +
        `<path d="M15 1H${numW}V${h - 1}H15A14 14 0 0 1 1 ${h - 15}V15A14 14 0 0 1 15 1Z" fill="${c.gradient([t.cyan, t.violet])}"/>` +
        c.text(num, { x: numW / 2 + 1, y: h / 2 + 7, size: 20, family: 'mono', weight: 700, fill: t.card, anchor: 'middle' }) +
        c.text(text, { x: numW + 22, y: h / 2 + 8, size: 22, weight: 700, fill: t.t1, tracking: -0.4 })
      );
    },
  });
}

function project(t, p, index) {
  const c = new Canvas(t, `p${index}`);
  const fh = p.flowHeight ?? 84;
  const h = 140 + fh + 92;
  return c.render({
    w: W,
    h,
    title: `${p.title}: ${p.hook} Flow: ${p.flow.map((s) => (s.parallel ? s.parallel.map((q) => q.label).join(' and ') : s.label)).join(', then ')}. Stack: ${p.stack.map((s) => s[0]).join(', ')}.`,
    orbs: (c) => c.orb(700, 20, 260, 110, (index + 2) % 4, 'dr2', -index) + c.orb(110, h, 250, 110, index % 4, 'dr1', -index - 3),
    streaks: (c) => c.streak(22, 220, index % 2 ? 'st2' : 'st'),
    body: (c) => {
      const flowSteps = p.flow.map((s) =>
        s.parallel ? { parallel: s.parallel.map((q) => ({ ...q, color: color(t, q.color) })) } : { ...s, color: color(t, s.color) },
      );
      return (
        c.text(p.eyebrow, { x: M, y: 48, size: 11.5, weight: 600, fill: t.t3, tracking: 2 }) +
        c.text(p.title, { x: M, y: 84, size: 28, weight: 700, fill: t.t1, tracking: -0.5 }) +
        c.text(p.hook, { x: M, y: 112, size: 15, weight: 500, fill: t.t2 }) +
        c.flow(flowSteps, { y: 132, h: fh }) +
        c.pillRow(M, 132 + fh + 24, p.stack.map(([l, k]) => [l, color(t, k)])).svg
      );
    },
  });
}

function internship(t) {
  const c = new Canvas(t, 'in');
  const i = INTERNSHIP;
  let rowsBottom = 0;
  const bodyFn = (c) => {
    const rows = c.pillRow(M, 136, i.stack.map(([l, k]) => [l, color(t, k)]));
    rowsBottom = rows.bottom;
    return (
      c.text(i.eyebrow, { x: M, y: 48, size: 11.5, weight: 600, fill: t.t3, tracking: 2 }) +
      c.text(i.company, { x: M, y: 84, size: 28, weight: 700, fill: t.t1, tracking: -0.5 }) +
      c.pill(M + c.measure(i.company, { size: 28, weight: 700, tracking: -0.5 }) + 14, 63, i.role, t.green, { size: 13, h: 28 }).svg +
      c.text(i.line, { x: M, y: 112, size: 15, weight: 500, fill: t.t2 }) +
      rows.svg
    );
  };
  // Measure once to size the card around the wrapped pill rows.
  bodyFn(new Canvas(t, 'tmp'));
  const h = rowsBottom + 40;
  return c.render({
    w: W,
    h,
    title: `${i.role} at ${i.company}, July to August 2026, Ahmedabad. ${i.line}. Stack: ${i.stack.map((s) => s[0]).join(', ')}.`,
    orbs: (c) => c.orb(720, 30, 240, 100, 3, 'dr3', -2) + c.orb(100, h, 240, 100, 0, 'dr1', -6),
    body: bodyFn,
  });
}

function toolkit(t) {
  const c = new Canvas(t, 'tk');
  const labelW = 180;
  const draw = (c) => {
    let y = 40;
    let out = '';
    for (const [label, k, items] of TOOLKIT) {
      const col = color(t, k);
      out += `<circle cx="${M + 5}" cy="${y + 15}" r="4.5" fill="${col}"/>`;
      out += c.text(label, { x: M + 20, y: y + 20, size: 13, family: 'mono', weight: 500, fill: t.t2 });
      const rows = c.pillRow(M + labelW, y, items.map((l) => [l, col]), { size: 13, h: 30, gap: 8, rowGap: 8 });
      out += rows.svg;
      y = rows.bottom + 14;
    }
    return { out, bottom: y };
  };
  const h = draw(new Canvas(t, 'tmp')).bottom + 24;
  return c.render({
    w: W,
    h,
    title: 'Toolkit. ' + TOOLKIT.map(([label, , items]) => `${label}: ${items.join(', ')}`).join('. ') + '.',
    orbs: (c) => c.orb(760, h / 2, 220, 180, 1, 'dr2', -2) + c.orb(60, 30, 200, 90, 3, 'dr3', -5),
    body: (c) => draw(c).out,
  });
}

function footer(t) {
  const c = new Canvas(t, 'ft');
  return c.render({
    w: WIDE,
    h: 180,
    title: `${FOOTER.title} ${FOOTER.line}.`,
    orbs: (c) => c.orb(WIDE / 2, 180, 440, 110, 1, 'dr1', 0) + c.orb(150, 0, 260, 90, 3, 'dr2', -3) + c.orb(WIDE - 120, 10, 260, 90, 2, 'dr3', -5),
    streaks: (c) => c.streak(40, 240, 'st') + c.streak(150, 300, 'st2'),
    body: (c) => {
      const grad = c.gradient([t.cyan, t.violet, t.pink], { y2: 0 });
      return (
        c.text(FOOTER.title, { x: WIDE / 2, y: 96, size: 34, weight: 700, fill: grad, anchor: 'middle', tracking: -0.8 }) +
        c.text(FOOTER.line, { x: WIDE / 2, y: 128, size: 14, family: 'mono', weight: 400, fill: t.t2, anchor: 'middle' })
      );
    },
  });
}

export function allCards(t) {
  return {
    hero: hero(t),
    status: status(t),
    'buttons/github': button(t, 'GitHub', 'violet'),
    'buttons/linkedin': button(t, 'LinkedIn', 'blue'),
    'buttons/devto': button(t, 'DEV.to', 'pink'),
    ...Object.fromEntries(Object.keys(HEADINGS).map((k) => [`headings/${k}`, heading(t, k)])),
    ...Object.fromEntries(PROJECTS.map((p, i) => [`projects/${p.slug}`, project(t, p, i)])),
    internship: internship(t),
    toolkit: toolkit(t),
    ...progressCards(t),
    footer: footer(t),
    divider: divider(t),
  };
}
