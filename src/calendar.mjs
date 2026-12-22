// Reading GitHub's public contribution calendar, strictly.
// A count that cannot be read is an error, never a zero: a silent zero once published an empty chart.

const COUNT = /^(\d+) contributions? on /;
const NONE = /^No contributions on /;

// Each day cell carries its date, an id and a shade level (0 to 4); its tooltip holds the count.
export function parseCalendar(html) {
  const tips = new Map();
  for (const m of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) tips.set(m[1], m[2].trim());

  const days = [];
  for (const m of html.matchAll(/<td\b[^>]*>/g)) {
    const tag = m[0];
    const date = tag.match(/data-date="(\d{4}-\d\d-\d\d)"/)?.[1];
    const id = tag.match(/\bid="([^"]+)"/)?.[1];
    if (!date || !id) continue;
    const text = tips.get(id) ?? '';
    const count = COUNT.test(text) ? Number(text.match(COUNT)[1]) : NONE.test(text) ? 0 : null;
    if (count === null) throw new Error(`no readable count for ${date} (tooltip: ${JSON.stringify(text.slice(0, 60))})`);
    const level = Number(tag.match(/data-level="(\d)"/)?.[1] ?? NaN);
    if (!Number.isNaN(level) && (level > 0) !== (count > 0)) {
      throw new Error(`${date} is shaded level ${level} but reads ${count} contributions`);
    }
    days.push([date, count]);
  }
  return days;
}

// A refresh may add contributions or trim a few (a repo made private); losing most of them at once
// means GitHub served an incomplete calendar, so the last good data should stay.
export function compareWithPrevious(previousDays, nextDays, { keep = 0.5 } = {}) {
  const next = new Map(nextDays);
  let before = 0;
  let after = 0;
  for (const [date, n] of previousDays) {
    if (!next.has(date)) continue;
    before += n;
    after += next.get(date);
  }
  if (before > 0 && after < before * keep) {
    return { ok: false, reason: `contributions on already-recorded days fell from ${before} to ${after}` };
  }
  return { ok: true };
}
