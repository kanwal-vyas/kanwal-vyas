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
const PER_THEME_BUDGET = 500 * 1024;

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
    const budget = /[\\/]hero\.(dark|light)\.svg$/.test(file) ? HERO_BUDGET : PER_FILE_BUDGET;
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
    assert.ok(alt && alt.trim().length > 0, `${src} has no alt text`);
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
