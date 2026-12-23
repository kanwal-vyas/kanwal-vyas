import { mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { optimize } from 'svgo';
import { THEMES } from './tokens.mjs';
import { allCards } from './cards.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'assets');

// Keep ids, <title>, the inline <style> and offset-path styles intact; only minify.
const svgoConfig = {
  multipass: true,
  floatPrecision: 2,
  plugins: [
    {
      name: 'preset-default',
      params: {
        overrides: {
          cleanupIds: false,
          inlineStyles: false,
          minifyStyles: false,
          removeTitle: false,
          // Keep the viewBox: without it some browsers clip instead of scaling an image shown at a
          // different size, and every card here is resized to fit the README column.
          removeViewBox: false,
          removeUnknownsAndDefaults: false,
          convertShapeToPath: false,
          mergePaths: false,
          collapseGroups: false,
          convertPathData: false,
          // Glints start at opacity 0 and fade in through CSS animation; keep them.
          removeHiddenElems: false,
        },
      },
    },
  ],
};

rmSync(out, { recursive: true, force: true });
let count = 0;
let bytes = 0;
const chartTitles = {};
for (const theme of Object.values(THEMES)) {
  for (const [name, svg] of Object.entries(allCards(theme))) {
    if (name.startsWith('progress/')) chartTitles[name] = svg.match(/<title>([^<]*)<\/title>/)[1];
    const file = join(out, `${name}.${theme.name}.svg`);
    mkdirSync(dirname(file), { recursive: true });
    const { data } = optimize(svg, { ...svgoConfig, path: file });
    writeFileSync(file, data);
    count += 1;
    bytes += Buffer.byteLength(data);
  }
}
console.log(`Wrote ${count} SVGs (${(bytes / 1024).toFixed(1)} KB) to assets/`);

// The live charts' numbers change on every refresh, so their README alt text is rewritten to match.
const readmePath = join(root, 'README.md');
const readme = readFileSync(readmePath, 'utf8');
let synced = readme;
for (const [name, title] of Object.entries(chartTitles)) {
  const img = new RegExp(`(<img src="assets/${name}\\.light\\.svg"[^>]*alt=")[^"]*(")`);
  if (!img.test(synced)) throw new Error(`README has no image for ${name}`);
  synced = synced.replace(img, (_, a, b) => `${a}${title}${b}`);
}
if (synced !== readme) {
  writeFileSync(readmePath, synced);
  console.log('Updated chart alt text in README.md');
}
