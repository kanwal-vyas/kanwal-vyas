// Snapshot of public GitHub activity for the progress section.
// Fetches the public contribution calendar (every year since the account was created) and the
// language breakdown of each owned, non-fork repository, then writes src/data/progress.json.
// The build reads only that file, so builds stay offline and the profile never calls GitHub live.
//
// Run: npm run data   (then npm run build). The refresh-progress workflow runs both every 6 hours.
//
// If the calendar cannot be read, or reads far lower than the data already saved, it retries and then
// keeps the saved data rather than publishing a broken chart. After a genuine large drop (a big repo
// deleted or made private), accept it with: ACCEPT_DROP=1 npm run data

import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCalendar, compareWithPrevious } from '../src/calendar.mjs';

const USER = 'kanwal-vyas';
// The profile repo itself only holds this generator, so it is left out of the language mix.
const SKIP_REPOS = new Set([USER]);
const HEADERS = { 'User-Agent': 'profile-build', Accept: 'application/vnd.github+json' };

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'src', 'data', 'progress.json');

// In GitHub Actions the workflow's own token lifts the API rate limit; locally no token is needed.
const TOKEN = process.env.GITHUB_TOKEN;

async function get(url, as = 'json') {
  const headers = TOKEN && url.startsWith('https://api.github.com/') ? { ...HEADERS, Authorization: `Bearer ${TOKEN}` } : HEADERS;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  return as === 'json' ? res.json() : res.text();
}

const ATTEMPTS = 4;
const RETRY_WAIT_MS = Number(process.env.RETRY_WAIT_MS ?? 30_000);

const user = await get(`https://api.github.com/users/${USER}`);
const today = new Date().toISOString().slice(0, 10);
const firstYear = Number(user.created_at.slice(0, 4));
const lastYear = Number(today.slice(0, 4));
const saved = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')).days : [];

async function fetchCalendar() {
  const byDate = new Map();
  for (let year = firstYear; year <= lastYear; year++) {
    const html = await get(`https://github.com/users/${USER}/contributions?from=${year}-01-01&to=${year}-12-31`, 'text');
    for (const [date, n] of parseCalendar(html)) if (date <= today) byDate.set(date, n);
  }
  const days = [...byDate.entries()].sort(([a], [b]) => a.localeCompare(b));
  if (days.length < 300) throw new Error(`only ${days.length} calendar days parsed; the page format may have changed`);
  return days;
}

let days;
let problem;
let unreadable = false;
for (let attempt = 1; attempt <= ATTEMPTS && !days; attempt++) {
  try {
    const candidate = await fetchCalendar();
    const check = process.env.ACCEPT_DROP ? { ok: true } : compareWithPrevious(saved, candidate);
    if (check.ok) days = candidate;
    else [problem, unreadable] = [check.reason, false];
  } catch (error) {
    [problem, unreadable] = [error.message, true];
  }
  if (!days) {
    console.log(`Attempt ${attempt} of ${ATTEMPTS}: ${problem}`);
    if (attempt < ATTEMPTS) await new Promise((resolve) => setTimeout(resolve, RETRY_WAIT_MS));
  }
}
if (!days) {
  // An unreadable page needs a code fix, so fail loudly; a sudden drop is kept back with a warning.
  if (unreadable) throw new Error(`Calendar unreadable after ${ATTEMPTS} attempts, saved data kept: ${problem}`);
  console.log(`::warning::Kept the saved progress data: ${problem}`);
  process.exit(0);
}

const repos = (await get(`https://api.github.com/users/${USER}/repos?per_page=100&type=owner`)).filter(
  (r) => !r.fork && !SKIP_REPOS.has(r.name),
);
const languages = {};
for (const r of repos) {
  const langs = await get(r.languages_url);
  for (const [lang, bytes] of Object.entries(langs)) languages[lang] = (languages[lang] ?? 0) + bytes;
}

const snapshot = {
  user: USER,
  snapshot: today,
  accountCreated: user.created_at.slice(0, 10),
  days,
  languages,
  repos: repos
    .map((r) => ({ name: r.name, created: r.created_at.slice(0, 10), language: r.language }))
    .sort((a, b) => a.created.localeCompare(b.created)),
};
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(snapshot) + '\n');
const total = days.reduce((s, [, n]) => s + n, 0);
console.log(`Wrote ${out}: ${days.length} days (${days[0][0]} to ${days.at(-1)[0]}), ${total} contributions, ${repos.length} repos`);
