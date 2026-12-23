import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { optimize } from 'svgo';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const assetsDir = join(root, 'assets');

const PER_FILE_BUDGET = 40 * 1024;
// The header carries the rendered lotus plate and the terminal, so it gets a larger allowance.
const HERO_BUDGET = 150 * 1024;
// The live charts redraw every few hours and their labels change with the data, so they get headroom.
const CHART_BUDGET = 48 * 1024;
// Raised from 500 KB when section 04 gained three chart cards (about 100 KB per theme, mostly text outlines).
const PER_THEME_BUDGET = 600 * 1024;

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const svgs = existsSync(assetsDir) ? walk(assetsDir).filter((f) => f.endsWith('.svg')) : [];
const readme = existsSync(join(root, 'README.md')) ? readFileSync(join(root, 'README.md'), 'utf8') : '';
const viewBox = (src) => src.match(/viewBox="([^"]+)"/)?.[1];

test('assets exist', () => {
  assert.ok(svgs.length > 0, 'no SVG assets found; run npm run build');
});

test('every SVG is well-formed XML', () => {
  for (const file of svgs) {
    assert.doesNotThrow(() => optimize(readFileSync(file, 'utf8'), { path: file }), file);
  }
});

test('SVGs contain nothing GitHub or viewers could block or that could load from elsewhere', () => {
  const banned = [/<script/i, /<foreignObject/i, /<text[\s>]/i, /@import/i, /@font-face/i, /href="https?:/i, /url\(\s*['"]?https?:/i];
  for (const file of svgs) {
    const src = readFileSync(file, 'utf8');
    for (const pattern of banned) assert.ok(!pattern.test(src), `${file} matches ${pattern}`);
  }
});

test('every dark asset has a light twin with the same viewBox, and vice versa', () => {
  for (const file of svgs) {
    const twin = file.endsWith('.dark.svg')
      ? file.replace(/\.dark\.svg$/, '.light.svg')
      : file.replace(/\.light\.svg$/, '.dark.svg');
    assert.ok(file.endsWith('.dark.svg') || file.endsWith('.light.svg'), `${file} has no theme suffix`);
    assert.ok(existsSync(twin), `${file} has no twin`);
    assert.equal(viewBox(readFileSync(file, 'utf8')), viewBox(readFileSync(twin, 'utf8')), `${file} viewBox differs from twin`);
  }
});

test('animated SVGs switch motion off for reduced-motion viewers', () => {
  for (const file of svgs) {
    const src = readFileSync(file, 'utf8');
    if (/animation:/.test(src)) assert.match(src, /prefers-reduced-motion/, file);
  }
});

test('embedded raster images are inline webp or png only', () => {
  for (const file of svgs) {
    const svg = readFileSync(file, 'utf8');
    for (const m of svg.matchAll(/<image\b[^>]*\bhref="([^"]{0,40})/g)) {
      assert.match(m[1], /^data:image\/(webp|png);base64,/, `${file} embeds ${m[1]}`);
    }
  }
});

test('assets stay within size budgets', () => {
  const totals = { dark: 0, light: 0 };
  for (const file of svgs) {
    const size = statSync(file).size;
    const budget = /[\\/]hero\.(dark|light)\.svg$/.test(file)
      ? HERO_BUDGET
      : /[\\/]progress[\\/]/.test(file)
        ? CHART_BUDGET
        : PER_FILE_BUDGET;
    assert.ok(size <= budget, `${file} is ${size} bytes`);
    totals[file.endsWith('.dark.svg') ? 'dark' : 'light'] += size;
  }
  for (const [theme, total] of Object.entries(totals)) {
    assert.ok(total <= PER_THEME_BUDGET, `${theme} assets total ${total} bytes`);
  }
});

test('README exists', () => {
  assert.ok(readme.length > 0);
});

test('every README image is local, exists and has alt text', () => {
  const imgs = [...readme.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
  assert.ok(imgs.length > 0);
  for (const tag of imgs) {
    const src = tag.match(/src="([^"]+)"/)?.[1];
    const alt = tag.match(/alt="([^"]*)"/)?.[1];
    assert.ok(src, `${tag} has no src`);
    assert.ok(!/^https?:/.test(src), `${src} is a remote image`);
    assert.ok(existsSync(join(root, src)), `${src} does not exist`);
    // Dividers are decoration: an empty alt keeps screen readers from announcing them.
    if (/^assets\/divider\./.test(src)) assert.equal(alt, '', `${src} should have an empty alt`);
    else assert.ok(alt && alt.trim().length > 0, `${src} has no alt text`);
  }
  for (const m of readme.matchAll(/srcset="([^"]+)"/g)) {
    assert.ok(existsSync(join(root, m[1])), `${m[1]} does not exist`);
  }
});

test('README pictures offer both theme variants', () => {
  const pictures = [...readme.matchAll(/<picture>([\s\S]*?)<\/picture>/g)].map((m) => m[1]);
  assert.ok(pictures.length > 0);
  for (const p of pictures) {
    assert.match(p, /prefers-color-scheme: dark/);
    assert.match(p, /\.dark\.svg/);
    assert.match(p, /\.light\.svg/);
  }
});

test('README has no markdown images from remote hosts', () => {
  assert.ok(!/!\[[^\]]*\]\(https?:/.test(readme));
});

// The charts' numbers change on every refresh; the README must describe what they show now.
test('README alt text for each live chart matches the chart', () => {
  const decode = (str) => str.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
  const charts = svgs.filter((f) => /[\\/]progress[\\/][^\\/]+\.light\.svg$/.test(f));
  assert.ok(charts.length > 0, 'no progress charts were built');
  for (const file of charts) {
    const name = file.replace(/\\/g, '/').match(/assets\/(progress\/[^/]+)\.light\.svg$/)[1];
    const title = decode(readFileSync(file, 'utf8').match(/<title>([^<]*)<\/title>/)[1]);
    const alt = readme.match(new RegExp(`<img src="assets/${name}\\.light\\.svg"[^>]*alt="([^"]*)"`))?.[1];
    assert.ok(alt, `README has no image for ${name}`);
    assert.equal(decode(alt), title, `README alt for ${name} is out of date`);
  }
});

test('a warm divider separates the header and the footer from the body', () => {
  const divider = /<img src="assets\/divider\.light\.svg" width="100%" alt="">/g;
  assert.equal([...readme.matchAll(divider)].length, 2, 'expected two dividers');
  const at = (needle) => readme.indexOf(needle);
  const [first, second] = [...readme.matchAll(divider)].map((m) => m.index);
  assert.ok(at('assets/buttons/devto') < first && first < at("Hi, I'm Kanwal"), 'first divider should sit between the header and the intro');
  assert.ok(at('assets/progress/mix') < second && second < at('assets/footer'), 'second divider should sit between the last card and the footer');
});
