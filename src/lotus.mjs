// The lotus panel in the header: Kanwal's artwork (dark and light versions), cropped by
// scripts/prepare_art.py and embedded as WebP, with a little motion on top:
// glints that twinkle on the glass bubbles and petal tips, shimmering stamen beads, and a
// slow glow at the heart of the flower. The card's drifting colour glows also pass over the image.

import { readFileSync } from 'node:fs';

const art = (name) => new URL(`./art/${name}`, import.meta.url);
const image = (theme) => `data:image/webp;base64,${readFileSync(art(`lotus.${theme}.webp`)).toString('base64')}`;
const SPARKLES = JSON.parse(readFileSync(art('sparkles.json'), 'utf8'));

export const PANEL = { w: 296, h: 392 };

const STYLE = {
  dark: { star: '#FFFFFF', halo: '#FFFFFF', haloOpacity: 0.55, size: 1, core: '#FF5CA8', coreOpacity: 0.55, blend: 'screen', glowOpacity: 0.9, imageBlend: 'normal', glowFeather: 0 },
  light: { star: '#4F46E5', halo: '#7C3AED', haloOpacity: 0.6, size: 1.25, core: '#F0509A', coreOpacity: 0.32, blend: 'multiply', glowOpacity: 0.7, imageBlend: 'multiply', glowFeather: 22 },
};

export function lotusPanel(c, t, { x, y, w, h, glow = '' }) {
  if (w !== PANEL.w || h !== PANEL.h) throw new Error(`lotus panel must be ${PANEL.w}x${PANEL.h}, got ${w}x${h}`);
  const pts = SPARKLES[t.name];
  const s = STYLE[t.name];
  const at = ([px, py]) => [+(x + px).toFixed(1), +(y + py).toFixed(1)];

  // No frame: the image fades out over its last few pixels so it reads as part of the card.
  const soft = c.uid('lf');
  c.def(`<filter id="${soft}" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="4"/></filter>`);
  const fade = c.uid('lm');
  c.def(
    `<mask id="${fade}" maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}">` +
      `<rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" rx="10" fill="#FFFFFF" filter="url(#${soft})"/></mask>`,
  );
  // Light mode: the image multiplies onto the card, so its white background becomes the card
  // itself, glows included. The extra colour laid over the artwork then fades in over a wide
  // margin, so the panel never reads as a tinted rectangle.
  let glowMask = fade;
  if (s.glowFeather) {
    const g = s.glowFeather;
    const wideSoft = c.uid('lf');
    c.def(`<filter id="${wideSoft}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${g * 0.7}"/></filter>`);
    glowMask = c.uid('lm');
    c.def(
      `<mask id="${glowMask}" maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}">` +
        `<rect x="${x + g}" y="${y + g}" width="${w - 2 * g}" height="${h - 2 * g}" rx="${g}" fill="#FFFFFF" filter="url(#${wideSoft})"/></mask>`,
    );
  }
  const halo = c.uid('lh');
  c.def(
    `<radialGradient id="${halo}"><stop offset="0" stop-color="${s.halo}" stop-opacity="${s.haloOpacity}"/>` +
      `<stop offset="1" stop-color="${s.halo}" stop-opacity="0"/></radialGradient>`,
  );
  const core = c.uid('lg');
  c.def(
    `<radialGradient id="${core}"><stop offset="0" stop-color="${s.core}" stop-opacity="${s.coreOpacity}"/>` +
      `<stop offset=".5" stop-color="${s.core}" stop-opacity="${+(s.coreOpacity * 0.35).toFixed(2)}"/>` +
      `<stop offset="1" stop-color="${s.core}" stop-opacity="0"/></radialGradient>`,
  );
  // Four-point star with a soft halo, drawn once and reused.
  const star = c.uid('ls');
  c.def(
    `<g id="${star}"><circle r="5" fill="url(#${halo})"/>` +
      `<path d="M0-6.5Q.6-.6 6.5 0Q.6 .6 0 6.5Q-.6 .6-6.5 0Q-.6-.6 0-6.5Z" fill="${s.star}"/></g>`,
  );

  // Stagger the glints so only one or two flash at a time.
  const glints = [...pts.bubbles, ...pts.tips]
    .map((p, i, all) => {
      const [gx, gy] = at(p);
      const delay = -((i * 5) / all.length) * 2.3 % 5;
      const scale = +((i < pts.bubbles.length ? 0.9 : 1.15) * s.size).toFixed(2);
      return `<g transform="translate(${gx} ${gy}) scale(${scale})"><use class="glint" href="#${star}" style="animation-delay:${delay.toFixed(2)}s"/></g>`;
    })
    .join('');

  const beads = pts.stamens
    .map((p, i) => {
      const [bx, by] = at(p);
      return `<circle class="tw" style="animation-delay:${(-(i * 0.37) % 2.6).toFixed(2)}s" cx="${bx}" cy="${by}" r="2.6" fill="url(#${halo})"/>`;
    })
    .join('');

  const [cx, cy] = at(pts.core[0]);

  return (
    `<g mask="url(#${fade})" style="mix-blend-mode:${s.imageBlend}">` +
    `<image x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none" href="${image(t.name)}"/></g>` +
    // the card's moving colour, carried across the artwork
    `<g mask="url(#${glowMask})" opacity="${s.glowOpacity}" style="mix-blend-mode:${s.blend}">${glow}</g>` +
    `<circle class="pulse" cx="${cx}" cy="${cy}" r="40" fill="url(#${core})" style="mix-blend-mode:${s.blend}"/>` +
    beads +
    glints
  );
}
