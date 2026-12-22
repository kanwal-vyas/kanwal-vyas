// Every project fact below was checked against the public repository (see docs/DESIGN-SPEC.md, internal).
// Colours are theme token names, resolved per theme at render time.

export const LINKS = {
  github: 'https://github.com/kanwal-vyas',
  linkedin: 'https://www.linkedin.com/in/kanwal-v-451a7131a',
  devto: 'https://dev.to/kanwalvyas',
};

export const HERO = {
  name: 'Kanwal Vyas',
  tagline: 'Cybersecurity · Data Science · Backend Engineering',
  interests: [
    ['Cybersecurity', 'cyan'],
    ['Forensics', 'pink'],
    ['Data Science', 'violet'],
    ['Graph Analytics', 'amber'],
    ['Backend', 'green'],
  ],
};

export const WHOAMI = [
  { cmd: 'whoami' },
  { out: 'kanwal vyas: cybersecurity @ rru, data science @ iitm' },
  { out: 'into graphs, evidence trails, code that shows its work' },
  { cmd: 'ls ./work' },
  { dirs: [['fraud-graphs/', 'pink'], ['forensics/', 'cyan'], ['retrieval/', 'violet'], ['crime-data/', 'amber'], ['apis/', 'green']] },
  { cmd: 'cat now.txt' },
  { out: 'semester 6. two degrees. one very full calendar.' },
];

export const STATUS = [
  { eyebrow: 'NOW', title: 'Semester 6', lines: ['BTech CSE · Cybersecurity', 'Rashtriya Raksha University'], color: 'cyan' },
  { eyebrow: 'ALSO', title: 'IIT Madras', lines: ['BS Data Science', 'foundation year done'], color: 'violet' },
  { eyebrow: 'LATELY', title: 'Hacker House Goa', lines: ['TigerGraph challenge', 'shortlisted · 2026'], color: 'amber' },
  { eyebrow: 'HOUSE ROLES', title: 'Sundarbans House', lines: ['GHC member', 'outreach core team', 'IITM BS · Aug 2026 – now'], color: 'green' },
  { eyebrow: 'INTERNSHIP', title: 'Asite', lines: ['Intern', 'Ahmedabad · Jul – Aug 2026'], color: 'blue' },
  { eyebrow: 'OFF-SCREEN', title: 'Qalavant', lines: ['Head of Finance', 'drama & films club, RRU', 'Jul 2025 – Jul 2026'], color: 'pink' },
];

export const HEADINGS = {
  built: { text: "things i've built", note: 'six projects, every claim checked against the repo' },
  work: { text: "where i've worked", note: 'and where i study' },
  toolkit: { text: 'my toolkit', note: 'grouped by what it is for' },
  progress: { text: 'progress, plotted', note: 'live from github' },
};

export const PROJECTS = [
  {
    slug: 'aegis',
    title: 'AEGIS',
    eyebrow: 'AGENTIC AI · TIGERGRAPH HACKER HOUSE GOA 2026',
    hook: "an ai fraud investigator that isn't allowed to act alone.",
    flow: [
      { label: 'Alert', color: 't2' },
      { label: 'Shared device', color: 'pink' },
      { label: 'Linked cards', color: 'pink' },
      { label: 'Policy check', color: 'violet' },
      { gate: true, label: 'Human approval' },
    ],
    stack: [['Python', 'blue'], ['FastAPI', 'green'], ['TigerGraph · GSQL', 'amber'], ['MCP', 'violet'], ['Pydantic', 'pink']],
    repo: 'https://github.com/kanwal-vyas/agentic-fraud-investigation',
  },
  {
    slug: 'rag',
    title: 'RAG Knowledge Interface',
    eyebrow: 'VOICE RAG · HACKER HOUSE GOA 2026',
    hook: 'ask out loud, in hindi or english. it searches two ways first.',
    flow: [
      { label: 'Voice', color: 't2' },
      { label: 'Speech to text', color: 'cyan' },
      { parallel: [{ label: 'BM25', color: 'amber' }, { label: 'bge-m3 · Qdrant', color: 'violet' }] },
      { label: 'RRF fusion', color: 'pink' },
      { label: 'Grounded answer', color: 'green' },
    ],
    flowHeight: 104,
    stack: [['Python', 'blue'], ['FastAPI', 'green'], ['Qdrant', 'pink'], ['bge-m3', 'violet'], ['Sarvam STT', 'cyan']],
    repo: 'https://github.com/kanwal-vyas/rag-knowledge-interface',
  },
  {
    slug: 'niriksha',
    title: 'NIRIKSHA',
    eyebrow: 'DATA MINING · CYBERCRIME ANALYTICS',
    hook: "india's cybercrime records, mined for patterns, not verdicts.",
    flow: [
      { label: 'NCRB + Rajya Sabha', color: 't2' },
      { label: 'Star schema', color: 'amber' },
      { parallel: [{ label: 'Rules · Clusters', color: 'violet' }, { label: 'Outliers · Models', color: 'pink' }] },
      { label: 'FastAPI', color: 'green' },
      { label: 'Workstation', color: 'cyan' },
    ],
    flowHeight: 104,
    stack: [['Python', 'blue'], ['scikit-learn', 'amber'], ['SQLite', 'cyan'], ['FastAPI', 'green'], ['React', 'violet']],
    repo: 'https://github.com/kanwal-vyas/cybercrime-analytics',
  },
  {
    slug: 'voxplan',
    title: 'VoxPlan',
    eyebrow: 'LOCAL-FIRST · ML SCHEDULING',
    hook: "plans your week on your device, then warns you what'll slip.",
    flow: [
      { label: 'Tasks', color: 't2' },
      { label: 'Dependency sort', color: 'cyan' },
      { label: 'Day packing', color: 'violet' },
      { label: 'Delay risk', color: 'pink' },
      { gate: true, label: 'You approve' },
    ],
    stack: [['React', 'violet'], ['IndexedDB', 'cyan'], ['FastAPI', 'green'], ['scikit-learn', 'amber'], ['Web Speech API', 'pink']],
    repo: 'https://github.com/kanwal-vyas/VoxPlan',
  },
  {
    slug: 'resource-hub',
    title: 'Academic Resource Hub',
    eyebrow: 'FULL STACK · RASHTRIYA RAKSHA UNIVERSITY',
    hook: 'course notes for rru, checked by admins and summarised by ai.',
    flow: [
      { label: 'Upload', color: 't2' },
      { gate: true, label: 'Admin review' },
      { label: 'OCR + PDF text', color: 'cyan' },
      { label: 'AI summary', color: 'violet' },
      { label: 'Live alert', color: 'green' },
    ],
    stack: [['React', 'violet'], ['Express', 'green'], ['PostgreSQL', 'blue'], ['Supabase', 'cyan'], ['Socket.IO', 'pink'], ['Tesseract.js', 'amber']],
    repo: 'https://github.com/kanwal-vyas/Academic-Resource-Hub',
  },
  {
    slug: 'forensight',
    title: 'ForenSight',
    eyebrow: 'COLLABORATIVE PROJECT · IMAGE FORENSICS',
    hook: 'image forensics that shows its working and logs every step.',
    flow: [
      { label: 'Evidence', color: 't2' },
      { label: 'SHA-256', color: 'amber' },
      { label: '13 engines', color: 'cyan' },
      { label: 'Concern tier', color: 'violet' },
      { label: 'Signed report', color: 'green' },
    ],
    stack: [['FastAPI', 'green'], ['React · TypeScript', 'blue'], ['OpenCV', 'cyan'], ['Celery · Redis', 'pink'], ['PostgreSQL', 'violet']],
    repo: 'https://github.com/kharbashpriyanshu/ForenSight',
  },
  {
    slug: 'odyssey',
    title: 'Odyssey',
    eyebrow: 'WEBGL · EXPLORABLE 3D WORLD',
    hook: 'a 3d world you walk through, scored live by code.',
    flow: [
      { label: 'Whispering Grove', color: 'green' },
      { label: 'Crystal Caverns', color: 'cyan' },
      { label: 'Abyssal Deep', color: 'blue' },
      { label: 'Ember Wastes', color: 'amber' },
      { label: 'End portal', color: 'violet' },
    ],
    stack: [['React', 'violet'], ['Three.js · R3F', 'cyan'], ['Web Audio API', 'pink'], ['Vite', 'amber'], ['Cloudflare Pages', 'green']],
    repo: 'https://github.com/kanwal-vyas/Odyssey',
  },
];

export const INTERNSHIP = {
  eyebrow: 'INTERNSHIP · JUL – AUG 2026 · AHMEDABAD',
  company: 'Asite Solutions',
  role: 'Intern',
  line: 'worked on FeedbackHub, a Spring Boot + React feedback app',
  stack: [['Java 21', 'amber'], ['Spring Boot', 'green'], ['Spring Security · JWT', 'cyan'], ['JPA · Hibernate', 'violet'], ['H2', 'blue'], ['React', 'violet'], ['Recharts', 'pink']],
};

export const TOOLKIT = [
  ['languages', 'cyan', ['C', 'C++', 'Java', 'Python', 'JavaScript', 'SQL']],
  ['backend & apis', 'green', ['Spring Boot', 'FastAPI', 'Node.js', 'Express', 'Flask', 'Socket.IO']],
  ['frontend', 'violet', ['React', 'HTML', 'CSS', 'Tailwind CSS']],
  ['databases', 'blue', ['PostgreSQL', 'Supabase', 'MySQL', 'SQLite', 'MongoDB', 'H2']],
  ['graph & retrieval', 'amber', ['TigerGraph · GSQL', 'Qdrant', 'BM25 · hybrid search', 'RAG']],
  ['data & ml', 'pink', ['scikit-learn', 'data analysis', 'visualisation', 'machine learning', 'NLP basics']],
  ['security & tools', 'red', ['Linux', 'Kali Linux', 'Git', 'GitHub', 'VS Code']],
];

export const FOOTER = {
  title: "let's build something.",
  line: 'say hi on linkedin or dev.to',
};
