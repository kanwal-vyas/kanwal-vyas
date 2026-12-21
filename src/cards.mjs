import { Canvas } from './lib/svg.mjs';
import { WIDTH as W, MARGIN as M } from './tokens.mjs';
import { HERO, WHOAMI, STATUS, HEADINGS, PROJECTS, INTERNSHIP, TOOLKIT, FOOTER } from './content.mjs';

const color = (t, name) => t[name] ?? name;

function hero(t) {
  const c = new Canvas(t, 'h');
  return c.render({
    w: W,
    h: 340,
    title: `${HERO.name}. ${HERO.tagline}.`,
    orbs: (c) =>
      c.orb(130, 300, 260, 130, 0, 'dr1', 0) +
      c.orb(640, 40, 280, 110, 1, 'dr2', -2) +
      c.orb(760, 300, 200, 100, 3, 'dr3', -4) +
      c.orb(380, -10, 200, 80, 2, 'dr2', -6),
    streaks: (c) => c.streak(66, 260, 'st') + c.streak(300, 320, 'st2'),
    body: (c) => {
      const grad = c.gradient([t.cyan, t.violet, t.pink]);
      const rows = c.pillRow(M, 200, HERO.interests.map(([l, k]) => [l, color(t, k)]));
      return (
        c.orb(M + 50, 114, 90, 90, 1, 'glow', -1) +
        `<rect x="${M}" y="64" width="100" height="100" rx="28" fill="${t.glass}" fill-opacity="${t.glassOpacity}" stroke="${grad}" stroke-width="2.5"/>` +
        c.text('KV', { x: M + 50, y: 129, size: 42, weight: 700, fill: grad, anchor: 'middle', tracking: -1 }) +
        c.text(HERO.name, { x: 172, y: 114, size: 50, weight: 700, fill: t.t1, tracking: -1.5 }) +
        c.text(HERO.tagline, { x: 174, y: 152, size: 19, weight: 500, fill: t.t2 }) +
        rows.svg +
        c.text('~/kanwal $', { x: M, y: 290, size: 16, family: 'mono', weight: 500, fill: t.green }) +
        c.text(HERO.prompt, { x: M + 108, y: 290, size: 16, family: 'mono', weight: 400, fill: t.t2 }) +
        `<rect class="blink" x="${M + 108 + c.measure(HERO.prompt, { size: 16, family: 'mono', weight: 400 }) + 6}" y="276" width="9" height="18" fill="${t.cyan}"/>`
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

function whoami(t) {
  const c = new Canvas(t, 'w');
  const lineH = 32;
  const top = 92;
  const h = top + WHOAMI.length * lineH + 30;
  return c.render({
    w: W,
    h,
    title:
      'Terminal. whoami: Kanwal Vyas, cybersecurity at RRU, data science at IIT Madras; into graphs, evidence trails, and code that shows its work. ' +
      'ls ./work: fraud-graphs, forensics, retrieval, crime-data, apis. cat now.txt: semester 6, two degrees, one very full calendar.',
    orbs: (c) => c.orb(720, 40, 240, 100, 1, 'dr2', -1) + c.orb(80, h, 240, 110, 3, 'dr1', -5),
    body: (c) => {
      let out =
        c.glassRect(M - 24, 24, W - 2 * (M - 24), h - 48, 14) +
        [t.red, t.amber, t.green].map((col, i) => `<circle cx="${M + i * 20}" cy="50" r="6" fill="${col}" opacity=".9"/>`).join('') +
        c.text('kanwal@rru: ~', { x: W / 2, y: 55, size: 14, family: 'mono', weight: 500, fill: t.t3, anchor: 'middle' }) +
        `<line x1="${M - 24}" y1="70" x2="${W - M + 24}" y2="70" stroke="${t.edge}" stroke-opacity="${t.edgeOpacity}"/>`;
      WHOAMI.forEach((ln, i) => {
        const y = top + 8 + i * lineH;
        const o = { size: 18, family: 'mono', weight: 400 };
        if (ln.cmd) {
          out += c.text('$', { ...o, x: M, y, weight: 500, fill: t.green }) + c.text(ln.cmd, { ...o, x: M + 24, y, weight: 500, fill: t.t1 });
        } else if (ln.dirs) {
          let x = M;
          for (const [d, k] of ln.dirs) {
            const r = c.run(d, { ...o, x, y, fill: color(t, k) });
            out += r.svg;
            x += r.width + 22;
          }
        } else {
          out += c.text(ln.out, { ...o, x: M, y, fill: t.t2 });
        }
      });
      const lastY = top + 8 + (WHOAMI.length - 1) * lineH;
      const endX = M + c.measure(WHOAMI[WHOAMI.length - 1].out, { size: 18, family: 'mono', weight: 400 }) + 8;
      return out + `<rect class="blink" x="${endX}" y="${lastY - 15}" width="10" height="20" fill="${t.cyan}"/>`;
    },
  });
}

function status(t) {
  const c = new Canvas(t, 's');
  const cw = (W - 2 * M - 32) / 3;
  return c.render({
    w: W,
    h: 196,
    title: STATUS.map((s) => `${s.eyebrow.toLowerCase()}: ${s.title}, ${s.lines.join(', ')}`).join('. ') + '.',
    orbs: (c) => c.orb(90, 200, 230, 100, 3, 'dr1', -3) + c.orb(720, 0, 230, 90, 1, 'dr3', -7),
    body: (c) =>
      STATUS.map((s, i) => {
        const x = M + i * (cw + 16);
        return (
          c.glassRect(x, 28, cw, 140, 14) +
          c.text(s.eyebrow, { x: x + 20, y: 58, size: 13, weight: 600, fill: t.t3, tracking: 2 }) +
          c.text(s.title, { x: x + 20, y: 92, size: 21, weight: 700, fill: t.t1 }) +
          c.text(s.lines[0], { x: x + 20, y: 120, size: 15, weight: 600, fill: color(t, s.color) }) +
          c.text(s.lines[1], { x: x + 20, y: 144, size: 14, weight: 500, fill: t.t2 })
        );
      }).join(''),
  });
}

function heading(t, key) {
  const c = new Canvas(t, `hd${key}`);
  const { text, note } = HEADINGS[key];
  const grad = c.gradient([t.t1, t.violet], { y2: 0 });
  return c.render({
    w: W,
    h: 88,
    frame: false,
    title: text,
    body: (c) => {
      const r = c.run(text, { x: 8, y: 50, size: 34, weight: 700, fill: grad, tracking: -0.8 });
      const lineGrad = c.gradient([t.cyan, t.violet, t.pink], { y2: 0 });
      return (
        r.svg +
        c.text(`// ${note}`, { x: r.width + 28, y: 49, size: 15, family: 'mono', weight: 400, fill: t.t3 }) +
        `<rect x="8" y="68" width="${W - 16}" height="2" rx="1" fill="${t.edge}" opacity="${t.edgeOpacity}"/>` +
        `<rect x="8" y="67" width="${r.width}" height="4" rx="2" fill="${lineGrad}"/>`
      );
    },
  });
}

function project(t, p, index) {
  const c = new Canvas(t, `p${index}`);
  const fh = p.flowHeight ?? 96;
  const h = 166 + fh + 92;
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
        c.text(p.eyebrow, { x: M, y: 56, size: 13, weight: 600, fill: t.t3, tracking: 2 }) +
        c.text(p.title, { x: M, y: 102, size: 36, weight: 700, fill: t.t1, tracking: -0.6 }) +
        c.text(p.hook, { x: M, y: 136, size: 18, weight: 500, fill: t.t2 }) +
        c.flow(flowSteps, { y: 160, h: fh }) +
        c.pillRow(M, 160 + fh + 30, p.stack.map(([l, k]) => [l, color(t, k)])).svg
      );
    },
  });
}

function internship(t) {
  const c = new Canvas(t, 'in');
  const i = INTERNSHIP;
  let rowsBottom = 0;
  const bodyFn = (c) => {
    const rows = c.pillRow(M, 172, i.stack.map(([l, k]) => [l, color(t, k)]));
    rowsBottom = rows.bottom;
    return (
      c.text(i.eyebrow, { x: M, y: 56, size: 13, weight: 600, fill: t.t3, tracking: 2 }) +
      c.text(i.company, { x: M, y: 102, size: 36, weight: 700, fill: t.t1, tracking: -0.6 }) +
      c.pill(M + c.measure(i.company, { size: 36, weight: 700, tracking: -0.6 }) + 16, 76, i.role, t.green, { size: 15, h: 32 }).svg +
      c.text(i.line, { x: M, y: 140, size: 18, weight: 500, fill: t.t2 }) +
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
  const labelW = 200;
  const draw = (c) => {
    let y = 40;
    let out = '';
    for (const [label, k, items] of TOOLKIT) {
      const col = color(t, k);
      out += `<circle cx="${M + 5}" cy="${y + 17}" r="5" fill="${col}"/>`;
      out += c.text(label, { x: M + 20, y: y + 22, size: 15, family: 'mono', weight: 500, fill: t.t2 });
      const rows = c.pillRow(M + labelW, y, items.map((l) => [l, col]), { size: 14, h: 34, gap: 8, rowGap: 8 });
      out += rows.svg;
      y = rows.bottom + 16;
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
    w: W,
    h: 210,
    title: `${FOOTER.title} ${FOOTER.line}.`,
    orbs: (c) => c.orb(400, 210, 360, 120, 1, 'dr1', 0) + c.orb(120, 0, 220, 90, 3, 'dr2', -3) + c.orb(700, 10, 220, 90, 2, 'dr3', -5),
    streaks: (c) => c.streak(48, 240, 'st') + c.streak(170, 300, 'st2'),
    body: (c) => {
      const grad = c.gradient([t.cyan, t.violet, t.pink], { y2: 0 });
      return (
        c.text(FOOTER.title, { x: W / 2, y: 112, size: 44, weight: 700, fill: grad, anchor: 'middle', tracking: -1.2 }) +
        c.text(FOOTER.line, { x: W / 2, y: 148, size: 17, family: 'mono', weight: 400, fill: t.t2, anchor: 'middle' })
      );
    },
  });
}

export function allCards(t) {
  return {
    hero: hero(t),
    whoami: whoami(t),
    status: status(t),
    'buttons/github': button(t, 'GitHub', 'violet'),
    'buttons/linkedin': button(t, 'LinkedIn', 'blue'),
    'buttons/devto': button(t, 'DEV.to', 'pink'),
    ...Object.fromEntries(Object.keys(HEADINGS).map((k) => [`headings/${k}`, heading(t, k)])),
    ...Object.fromEntries(PROJECTS.map((p, i) => [`projects/${p.slug}`, project(t, p, i)])),
    internship: internship(t),
    toolkit: toolkit(t),
    footer: footer(t),
  };
}
