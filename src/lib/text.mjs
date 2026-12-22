// Text is drawn as outlined glyphs so the SVGs never request or embed a font.
// Each glyph is defined once per file and reused with <use>, which keeps files small.
import opentype from 'opentype.js';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const fontFile = (pkg, file) => require.resolve(`@fontsource/${pkg}/files/${file}`);

const FONT_FILES = {
  'inter-400': fontFile('inter', 'inter-latin-400-normal.woff'),
  'inter-500': fontFile('inter', 'inter-latin-500-normal.woff'),
  'inter-600': fontFile('inter', 'inter-latin-600-normal.woff'),
  'inter-700': fontFile('inter', 'inter-latin-700-normal.woff'),
  'mono-400': fontFile('jetbrains-mono', 'jetbrains-mono-latin-400-normal.woff'),
  'mono-500': fontFile('jetbrains-mono', 'jetbrains-mono-latin-500-normal.woff'),
  'mono-700': fontFile('jetbrains-mono', 'jetbrains-mono-latin-700-normal.woff'),
  'tradewinds-400': fontFile('trade-winds', 'trade-winds-latin-400-normal.woff'),
};

const loaded = new Map();
function loadFont(key) {
  if (!loaded.has(key)) {
    const path = FONT_FILES[key];
    if (!path) throw new Error(`Unknown font ${key}`);
    const buf = readFileSync(path);
    loaded.set(key, opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)));
  }
  return loaded.get(key);
}

const fontKey = (family, weight) => `${family}-${weight}`;

function glyphsFor(font, str) {
  return [...str].map((ch) => {
    const index = font.charToGlyphIndex(ch);
    if (index === 0 && ch !== ' ') throw new Error(`Glyph missing for "${ch}" in "${str}"`);
    return font.glyphs.get(index);
  });
}

export function measure(str, { size, family = 'inter', weight = 600, tracking = 0 }) {
  const font = loadFont(fontKey(family, weight));
  const units = glyphsFor(font, str).reduce((sum, g) => sum + g.advanceWidth, 0);
  return (units * size) / font.unitsPerEm + tracking * Math.max(0, [...str].length - 1);
}

const fmt = (n) => +n.toFixed(2);

// Glyphs are stored at UNITS per em with integer coordinates and relative commands:
// 200 units keeps outlines within a quarter pixel at the largest size used (50px).
const UNITS = 200;

function compactPath(commands) {
  let d = '';
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  const r = Math.round;
  const num = (arr) => arr.map((n, i) => (i > 0 && n >= 0 ? ' ' : '') + n).join('');
  for (const c of commands) {
    if (c.type === 'M') {
      const x = r(c.x);
      const y = r(c.y);
      d += 'm' + num([x - cx, y - cy]);
      cx = sx = x;
      cy = sy = y;
    } else if (c.type === 'L') {
      const x = r(c.x);
      const y = r(c.y);
      if (x === cx && y === cy) continue;
      if (y === cy) d += 'h' + (x - cx);
      else if (x === cx) d += 'v' + (y - cy);
      else d += 'l' + num([x - cx, y - cy]);
      cx = x;
      cy = y;
    } else if (c.type === 'Q') {
      const x = r(c.x);
      const y = r(c.y);
      d += 'q' + num([r(c.x1) - cx, r(c.y1) - cy, x - cx, y - cy]);
      cx = x;
      cy = y;
    } else if (c.type === 'C') {
      const x = r(c.x);
      const y = r(c.y);
      d += 'c' + num([r(c.x1) - cx, r(c.y1) - cy, r(c.x2) - cx, r(c.y2) - cy, x - cx, y - cy]);
      cx = x;
      cy = y;
    } else if (c.type === 'Z') {
      d += 'z';
      cx = sx;
      cy = sy;
    }
  }
  return d;
}

export class TextRenderer {
  constructor(prefix = 'g') {
    this.prefix = prefix;
    this.defsMap = new Map();
    this.ids = new Map();
  }

  #glyphId(key, font, glyph) {
    const mapKey = `${key}:${glyph.index}`;
    if (!this.ids.has(mapKey)) {
      const id = `${this.prefix}g${this.ids.size.toString(36)}`;
      this.ids.set(mapKey, id);
      this.defsMap.set(id, compactPath(glyph.getPath(0, 0, UNITS).commands));
    }
    return this.ids.get(mapKey);
  }

  run(str, { x, y, size, family = 'inter', weight = 600, fill, anchor = 'start', tracking = 0, cls = '' }) {
    const key = fontKey(family, weight);
    const font = loadFont(key);
    const scale = size / UNITS;
    const toUnits = UNITS / font.unitsPerEm;
    const width = measure(str, { size, family, weight, tracking });
    const startX = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
    const trackUnits = tracking / scale;
    let pen = 0;
    const uses = [];
    for (const glyph of glyphsFor(font, str)) {
      if (glyph.path.commands.length) uses.push(`<use href="#${this.#glyphId(key, font, glyph)}" x="${Math.round(pen)}"/>`);
      pen += glyph.advanceWidth * toUnits + trackUnits;
    }
    const clsAttr = cls ? ` class="${cls}"` : '';
    return {
      width,
      svg: `<g${clsAttr} fill="${fill}" transform="translate(${fmt(startX)} ${fmt(y)}) scale(${+scale.toFixed(4)})">${uses.join('')}</g>`,
    };
  }

  text(str, opts) {
    return this.run(str, opts).svg;
  }

  defs() {
    return [...this.defsMap].map(([id, d]) => `<path id="${id}" d="${d}"/>`).join('');
  }
}
