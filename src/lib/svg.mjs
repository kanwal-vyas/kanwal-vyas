import { TextRenderer, measure } from './text.mjs';
import { RADIUS } from '../tokens.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Motion: colours cycle through the orb palette and drift; streaks and dots run on short loops.
function styles(t) {
  const [a, b, c, d] = t.orbs;
  return `<style>
.dr1{animation:dr1 6s ease-in-out infinite alternate}
.dr2{animation:dr2 7.5s ease-in-out infinite alternate}
.dr3{animation:dr3 5s ease-in-out infinite alternate}
.dr1,.dr2,.dr3{transform-box:fill-box;transform-origin:center}
@keyframes dr1{to{transform:translate(110px,-26px) scale(1.18)}}
@keyframes dr2{to{transform:translate(-100px,28px) scale(.86)}}
@keyframes dr3{to{transform:translate(70px,22px) scale(1.12)}}
.hue{animation:hue 8s linear infinite}
@keyframes hue{0%,100%{stop-color:${a}}25%{stop-color:${b}}50%{stop-color:${c}}75%{stop-color:${d}}}
.st{animation:st 3.4s linear infinite}
.st2{animation:st 4.8s linear infinite -2s}
@keyframes st{from{transform:translateX(-340px)}to{transform:translateX(1140px)}}
.dot{animation:dot 4.2s ease-in-out infinite}
@keyframes dot{0%{offset-distance:0%;opacity:0}8%{opacity:1}74%{offset-distance:100%;opacity:1}90%,100%{offset-distance:100%;opacity:0}}
.gate{animation:gate 4.2s linear infinite}
@keyframes gate{0%,70%{opacity:.4}76%,88%{opacity:1}96%,100%{opacity:.4}}
.blink{animation:blink 1.1s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
.glow{animation:glow 3s ease-in-out infinite alternate}
@keyframes glow{from{opacity:.25}to{opacity:.7}}
.tw{animation:tw 2.6s ease-in-out infinite}
@keyframes tw{0%,100%{opacity:.35}50%{opacity:1}}
.glint{animation:glint 5s ease-in-out infinite;transform-box:fill-box;transform-origin:center;opacity:0}
@keyframes glint{0%,72%,100%{opacity:0;transform:scale(.3) rotate(0deg)}84%{opacity:1;transform:scale(1) rotate(45deg)}}
.pulse{animation:pulse 3.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.cm{animation:cm 4.5s linear infinite}
@keyframes cm{from{stroke-dashoffset:1000}to{stroke-dashoffset:0}}
@keyframes pulse{0%,100%{opacity:.55;transform:scale(.92)}50%{opacity:1;transform:scale(1.08)}}
@media (prefers-reduced-motion:reduce){.dr1,.dr2,.dr3,.hue,.st,.st2,.dot,.gate,.blink,.glow,.tw,.glint,.pulse,.cm{animation:none}.st,.st2,.dot,.cm{display:none}}
</style>`;
}

export class Canvas {
  constructor(theme, prefix) {
    this.t = theme;
    this.prefix = prefix;
    this.tr = new TextRenderer(prefix);
    this.extraDefs = [];
    this.n = 0;
  }

  uid(name) {
    this.n += 1;
    return `${this.prefix}${name}${this.n}`;
  }

  def(str) {
    this.extraDefs.push(str);
  }

  text(str, opts) {
    return this.tr.text(str, opts);
  }

  run(str, opts) {
    return this.tr.run(str, opts);
  }

  measure(str, opts) {
    return measure(str, opts);
  }

  glassRect(x, y, w, h, r = 14) {
    const t = this.t;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${t.glass}" fill-opacity="${t.glassOpacity}" stroke="${t.edge}" stroke-opacity="${t.edgeOpacity}"/>`;
  }

  // Soft colour orb: a radial gradient, cheaper to animate than a blur filter.
  orb(cx, cy, rx, ry, colorIndex, drift = 'dr1', hueDelay = 0, opacity = this.t.orbOpacity) {
    const t = this.t;
    const id = this.uid('o');
    const color = t.orbs[colorIndex % t.orbs.length];
    this.def(`<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${opacity}" class="hue" style="animation-delay:${hueDelay}s"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`);
    return `<ellipse class="${drift}" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`;
  }

  streak(y, width = 260, cls = 'st') {
    const id = this.uid('s');
    const [, b, , d] = this.t.orbs;
    this.def(`<linearGradient id="${id}"><stop offset="0" stop-color="${d}" stop-opacity="0"/><stop offset=".55" stop-color="${d}"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></linearGradient>`);
    return `<rect class="${cls}" x="0" y="${y}" width="${width}" height="2" rx="1" fill="url(#${id})"/>`;
  }

  gradient(stops, { x2 = 1, y2 = 1 } = {}) {
    const id = this.uid('lg');
    const s = stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`).join('');
    this.def(`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${s}</linearGradient>`);
    return `url(#${id})`;
  }

  pill(x, y, label, color, { size = 13.5, h = 30, padX = 14, weight = 600, solid = true } = {}) {
    const w = Math.round(measure(label, { size, weight }) + padX * 2);
    const base = solid ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${this.t.card}"/>` : '';
    const svg =
      base +
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${color}" fill-opacity=".11" stroke="${color}" stroke-opacity=".38"/>` +
      this.text(label, { x: x + w / 2, y: y + h / 2 + size * 0.36, size, weight, fill: color, anchor: 'middle' });
    return { svg, w };
  }

  pillRow(x, y, items, { maxX = 752, gap = 8, rowGap = 8, size = 13.5, h = 30 } = {}) {
    let cx = x;
    let cy = y;
    let out = '';
    for (const [label, color] of items) {
      const w = Math.round(measure(label, { size, weight: 600 }) + 28);
      if (cx + w > maxX && cx > x) {
        cx = x;
        cy += h + rowGap;
      }
      out += this.pill(cx, cy, label, color, { size, h }).svg;
      cx += w + gap;
    }
    return { svg: out, bottom: cy + h };
  }

  // A left-to-right flow of steps inside a glass panel; a dot travels the connectors.
  // step: {label, color} | {parallel: [{label,color},{label,color}]} | {gate: true, label}
  flow(steps, { x = 48, y, w = 704, h = 84 } = {}) {
    const t = this.t;
    const cy = y + h / 2;
    const ph = 32;
    let size = 13.5;
    const widthOf = (s) => {
      if (s.parallel) return Math.max(...s.parallel.map((p) => Math.round(measure(p.label, { size, weight: 600 }) + 26)));
      return Math.round(measure(s.label, { size, weight: 600 }) + 26) + (s.gate ? 22 : 0);
    };
    const gap = () => 18;
    let total;
    for (; size >= 11.5; size -= 0.5) {
      total = steps.reduce((sum, s) => sum + widthOf(s), 0) + gap() * (steps.length - 1);
      if (total <= w - 32) break;
    }
    let px = x + (w - total) / 2;
    let pills = '';
    let lines = '';
    const segs = [];
    let gateX = null;
    for (const s of steps) {
      const sw = widthOf(s);
      if (s.parallel) {
        [-25, 25].forEach((off, i) => {
          const p = s.parallel[i];
          const pw = Math.round(measure(p.label, { size, weight: 600 }) + 26);
          pills += this.pill(px + (sw - pw) / 2, cy + off - 15, p.label, p.color, { size, h: 30, padX: 13 }).svg;
        });
        segs.push({ start: px, end: px + sw, parallel: true });
      } else if (s.gate) {
        gateX = px + 2;
        pills += `<g class="gate"><line x1="${gateX}" y1="${cy - 26}" x2="${gateX}" y2="${cy + 26}" stroke="${t.amber}" stroke-width="2.5"/><line x1="${gateX + 7}" y1="${cy - 26}" x2="${gateX + 7}" y2="${cy + 26}" stroke="${t.amber}" stroke-width="2.5"/></g>`;
        pills += this.pill(px + 22, cy - ph / 2, s.label, t.amber, { size, h: ph, padX: 13 }).svg;
        segs.push({ start: px, end: px + sw, gate: true });
      } else {
        pills += this.pill(px, cy - ph / 2, s.label, s.color, { size, h: ph, padX: 13 }).svg;
        segs.push({ start: px, end: px + sw });
      }
      px += sw + gap();
    }
    const grad = this.gradient([t.cyan, t.violet, t.pink], { y2: 0 });
    for (let i = 0; i < segs.length - 1; i++) {
      const a = segs[i];
      const b = segs[i + 1];
      const endX = b.gate ? b.start - 2 : b.start;
      if (a.parallel) {
        lines += `<path d="M${a.end - 10} ${cy - 25}C${a.end + 6} ${cy - 25} ${a.end + 2} ${cy} ${endX} ${cy}M${a.end - 10} ${cy + 25}C${a.end + 6} ${cy + 25} ${a.end + 2} ${cy} ${endX} ${cy}"/>`;
      } else if (b.parallel) {
        lines += `<path d="M${a.end} ${cy}C${b.start - 2} ${cy} ${b.start - 6} ${cy - 25} ${b.start + 10} ${cy - 25}M${a.end} ${cy}C${b.start - 2} ${cy} ${b.start - 6} ${cy + 25} ${b.start + 10} ${cy + 25}"/>`;
      } else {
        lines += `<path d="M${a.end} ${cy}H${endX}"/>`;
      }
    }
    const last = segs[segs.length - 1];
    const stopX = last.gate ? gateX - 2 : last.start;
    const route = (dy) => {
      let d = `M${segs[0].end} ${cy}`;
      for (const sg of segs.slice(1)) {
        if (sg.start >= stopX) break;
        d += sg.parallel ? `L${sg.start} ${cy}L${sg.start + 10} ${cy + dy}L${sg.end - 10} ${cy + dy}L${sg.end} ${cy}` : `L${sg.end} ${cy}`;
      }
      return `${d}L${stopX} ${cy}`;
    };
    const routes = steps.some((s) => s.parallel) ? [route(-25), route(25)] : [route(0)];
    const dots = routes
      .map(
        (d, i) =>
          `<circle class="dot" r="11" fill="${t.orbs[3]}" opacity=".35" style="offset-path:path('${d}');animation-delay:${i * 0.35}s"/>` +
          `<circle class="dot" r="5" fill="${t.cyan}" style="offset-path:path('${d}');animation-delay:${i * 0.35}s"/>`,
      )
      .join('');
    return (
      this.glassRect(x, y, w, h) +
      `<g fill="none" stroke="${grad}" stroke-width="2">${lines}</g>` +
      dots +
      pills
    );
  }

  render({ w, h, title, body, orbs = '', streaks = '', frame = true }) {
    const t = this.t;
    const clip = this.uid('c');
    const bg = frame
      ? `<rect width="${w}" height="${h}" rx="${RADIUS}" fill="${t.card}"/>`
      : '';
    const edge = frame
      ? `<rect x=".75" y=".75" width="${w - 1.5}" height="${h - 1.5}" rx="${RADIUS - 0.5}" fill="none" stroke="${t.edge}" stroke-opacity="${t.edgeOpacity}" stroke-width="1.5"/>`
      : '';
    const content = typeof body === 'function' ? body(this) : body;
    const orbSvg = typeof orbs === 'function' ? orbs(this) : orbs;
    const streakSvg = typeof streaks === 'function' ? streaks(this) : streaks;
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">` +
      `<title>${esc(title)}</title>` +
      styles(t) +
      `<defs><clipPath id="${clip}"><rect width="${w}" height="${h}" rx="${RADIUS}"/></clipPath>${this.tr.defs()}${this.extraDefs.join('')}</defs>` +
      bg +
      `<g clip-path="url(#${clip})">${orbSvg}${streakSvg}</g>` +
      content +
      edge +
      `</svg>`
    );
  }
}
