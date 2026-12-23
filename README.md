<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/hero.dark.svg">
  <img src="assets/hero.light.svg" width="100%" alt="Kanwal Vyas. Cybersecurity, data science and backend engineering. A glass-like translucent lotus artwork with floating bubbles and specimen notes, beside a terminal. whoami: Kanwal Vyas, cybersecurity at RRU, data science at IIT Madras, into graphs, evidence trails and code that shows its work. ls ./work: fraud-graphs, forensics, retrieval, crime-data, apis. cat now.txt: semester 6, two degrees, one very full calendar. Interests: cybersecurity, forensics, data science, graph analytics, backend.">
</picture>

<a href="https://github.com/kanwal-vyas"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/buttons/github.dark.svg"><img src="assets/buttons/github.light.svg" height="56" alt="GitHub"></picture></a>
<a href="https://www.linkedin.com/in/kanwal-v-451a7131a"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/buttons/linkedin.dark.svg"><img src="assets/buttons/linkedin.light.svg" height="56" alt="LinkedIn"></picture></a>
<a href="https://dev.to/kanwalvyas"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/buttons/devto.dark.svg"><img src="assets/buttons/devto.light.svg" height="56" alt="DEV.to"></picture></a>

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/divider.dark.svg">
  <img src="assets/divider.light.svg" width="100%" alt="">
</picture>

Hi, I'm Kanwal 👋 I study cybersecurity at Rashtriya Raksha University and data science at IIT Madras, at the same time. Most of what I build sits where the two meet: fraud graphs, forensic evidence, crime statistics and search pipelines. I like systems that show their evidence before anyone acts on them, and I like writing about how they work.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/status.dark.svg">
  <img src="assets/status.light.svg" width="800" alt="Now: semester 6, BTech CSE in cybersecurity at Rashtriya Raksha University. Also: IIT Madras BS in Data Science, foundation year done. Lately: TigerGraph challenge at Hacker House Goa, shortlisted, 2026. House roles: Sundarbans House, IITM BS, GHC member and outreach core team member since August 2026. Internship: Intern at Asite, Ahmedabad, July to August 2026. Off-screen: Head of Finance at Qalavant, the drama and films club at RRU, July 2025 to July 2026.">
</picture>

<br><br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/headings/built.dark.svg">
  <img src="assets/headings/built.light.svg" width="800" alt="Things I've built">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/projects/aegis.dark.svg">
  <img src="assets/projects/aegis.light.svg" width="800" alt="AEGIS, an AI fraud investigator that isn't allowed to act alone. Flow: alert, shared device, linked cards, policy check, then a human approval gate. Stack: Python, FastAPI, TigerGraph and GSQL, MCP, Pydantic.">
</picture>

- A bounded agent (eight steps at most) picks read-only MCP graph tools on TigerGraph: shared devices, connected cards, velocity, fraud-ring components.
- GraphRAG adds closed-case precedent and policy context; assessment, uncertainty and evidence sufficiency are judged separately.
- It recommends but never executes. Actions wait for human approval, and SAR packages are prepared, not filed.

**[Repository](https://github.com/kanwal-vyas/agentic-fraud-investigation)** · [Live demo](https://agentic-fraud-investigation.onrender.com/) · [Video](https://youtu.be/0oeTPoTNVy4) · [Write-up](https://dev.to/kanwalvyas/building-aegis-an-agentic-fraud-investigation-system-with-tigergraph-mcp-and-graphrag-521f)

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/projects/rag.dark.svg">
  <img src="assets/projects/rag.light.svg" width="800" alt="RAG Knowledge Interface: ask out loud in Hindi or English, and it searches two ways first. Flow: voice, speech to text, then BM25 and bge-m3 with Qdrant in parallel, reciprocal rank fusion, grounded answer. Stack: Python, FastAPI, Qdrant, bge-m3, Sarvam speech to text.">
</picture>

- Hybrid retrieval over a Hindi and English corpus: BM25 for exact terms, bge-m3 embeddings in Qdrant for meaning, merged with Reciprocal Rank Fusion.
- Voice questions go through Sarvam streaming speech-to-text; answers pass grounding checks and guardrails before they're shown.
- Built for Hacker House Goa 2026.

**[Repository](https://github.com/kanwal-vyas/rag-knowledge-interface)** · [Live demo](https://hh-goa-rag-2026.vercel.app/)

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/projects/niriksha.dark.svg">
  <img src="assets/projects/niriksha.light.svg" width="800" alt="NIRIKSHA: India's cybercrime records, mined for patterns, not verdicts. Flow: NCRB and Rajya Sabha data, star schema, then association rules and clustering alongside outliers and models, FastAPI, analytics workstation. Stack: Python, scikit-learn, SQLite, FastAPI, React.">
</picture>

- NCRB Crime in India 2023 and a Rajya Sabha 2018–22 panel, modelled as a SQLite star schema and analysed separately.
- Association rules (Apriori, FP-Growth), K-Means clustering, regression and classification, and four outlier methods side by side.
- A read-only FastAPI service feeds a multi-page React analytics workstation; limitations are documented in the repo.

**[Repository](https://github.com/kanwal-vyas/cybercrime-analytics)** · [Live demo](https://niriksha-frontend.onrender.com/)

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/projects/voxplan.dark.svg">
  <img src="assets/projects/voxplan.light.svg" width="800" alt="VoxPlan plans your week on your device, then warns you what will slip. Flow: tasks, dependency sort, day packing, delay risk, then you approve. Stack: React, IndexedDB, FastAPI, scikit-learn, Web Speech API.">
</picture>

- Local-first: tasks live in IndexedDB and the app works offline. Voice commands use the browser's Web Speech API, with no cloud LLM.
- A deterministic scheduler orders tasks by dependency (with cycle detection) and packs them into daily capacity. You review a proposal before anything changes.
- A small personal pace model and a RandomForest delay-risk service flag tasks likely to slip, with an offline fallback.

**[Repository](https://github.com/kanwal-vyas/VoxPlan)** · [Live demo](https://voxplan-u31l.onrender.com/)

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/projects/resource-hub.dark.svg">
  <img src="assets/projects/resource-hub.light.svg" width="800" alt="Academic Resource Hub: course notes for RRU, checked by admins and summarised by AI. Flow: upload, admin review gate, OCR and PDF text, AI summary, live alert. Stack: React, Express, PostgreSQL, Supabase, Socket.IO, Tesseract.js.">
</picture>

- Resources are organised course → subject → unit, and uploads go through an admin verification queue before students see them.
- Scanned notes get OCR with Tesseract.js; AI summaries and resource-aware chat use Groq's Llama 3.1, falling back to Gemini.
- Student portal, admin panel and Express API in one monorepo, with Supabase auth, role-based access and Socket.IO notifications.

**[Repository](https://github.com/kanwal-vyas/Academic-Resource-Hub)**

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/projects/forensight.dark.svg">
  <img src="assets/projects/forensight.light.svg" width="800" alt="ForenSight, a collaborative project: image forensics that shows its working and logs every step. Flow: evidence, SHA-256 hash, 13 analysis engines, concern tier, signed report. Stack: FastAPI, React with TypeScript, OpenCV, Celery and Redis, PostgreSQL.">
</picture>

- A team project, built together with [@kharbashpriyanshu](https://github.com/kharbashpriyanshu); the repository lives on their account.
- Evidence is hashed at intake and kept unaltered; 13 analysis engines (metadata, ELA, noise, copy-move and more) run in the background.
- Results become concern tiers rather than real-or-fake verdicts, every step lands in a chained audit log, and case bundles are signed.

**[Repository](https://github.com/kharbashpriyanshu/ForenSight)** · [Live demo](https://forensight-frontend-six0.onrender.com)

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/projects/odyssey.dark.svg">
  <img src="assets/projects/odyssey.light.svg" width="800" alt="Odyssey: a 3D world you walk through, scored live by code. Journey: the Whispering Grove, Crystal Caverns, the Abyssal Deep and the Ember Wastes, ending at a portal. Stack: React, Three.js with React Three Fiber, Web Audio API, Vite, Cloudflare Pages.">
</picture>

- Walk through four biomes in the browser with WASD, or an on-screen joystick on phones, guided by a minimap and a lore card for each biome.
- No audio files: the soundtrack is generated live with the Web Audio API, each biome with its own scale, tempo and reverb, crossfading as you cross over.
- Rendering quality adapts to the device (memory, CPU cores, screen size), biomes load lazily, and there's a light and a dark mode.

**[Repository](https://github.com/kanwal-vyas/Odyssey)** · [Live demo](https://odyssey-b9e.pages.dev/)

<br><br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/headings/work.dark.svg">
  <img src="assets/headings/work.light.svg" width="800" alt="Where I've worked">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/internship.dark.svg">
  <img src="assets/internship.light.svg" width="800" alt="Intern at Asite Solutions, Ahmedabad, July to August 2026. Worked on FeedbackHub, a Spring Boot and React feedback app. Stack: Java 21, Spring Boot, Spring Security with JWT, JPA and Hibernate, H2, React, Recharts.">
</picture>

**Asite Solutions Pvt Ltd** · Intern · Ahmedabad · July – August 2026<br>
Internship work on FeedbackHub, a feedback app with student and admin roles: JWT-secured Spring Boot APIs on JPA/H2, and a React dashboard with daily counts and rating charts. [Internship project repository](https://github.com/kanwal-vyas/FeedbackHub)

**Rashtriya Raksha University** · BTech in Computer Science and Engineering, Cybersecurity · semester 5 done, semester 6 next<br>
**IIT Madras** · BS in Data Science and Applications · foundation year completed

<br><br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/headings/toolkit.dark.svg">
  <img src="assets/headings/toolkit.light.svg" width="800" alt="My toolkit">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/toolkit.dark.svg">
  <img src="assets/toolkit.light.svg" width="800" alt="Toolkit. Languages: C, C++, Java, Python, JavaScript, SQL. Backend and APIs: Spring Boot, FastAPI, Node.js, Express, Flask, Socket.IO. Frontend: React, HTML, CSS, Tailwind CSS. Databases: PostgreSQL, Supabase, MySQL, SQLite, MongoDB, H2. Graph and retrieval: TigerGraph and GSQL, Qdrant, BM25 and hybrid search, RAG. Data and ML: scikit-learn, data analysis, visualisation, machine learning, NLP basics. Security and tools: Linux, Kali Linux, Git, GitHub, VS Code.">
</picture>

<br><br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/headings/progress.dark.svg">
  <img src="assets/headings/progress.light.svg" width="800" alt="Progress, plotted">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/progress/calendar.dark.svg">
  <img src="assets/progress/calendar.light.svg" width="800" alt="Contribution calendar for the last 12 months: 628 contributions across 72 days, longest streak 18 days (3 Oct to 20 Oct), busiest day 46 on 22 Aug, 11 new public repos.">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/progress/climb.dark.svg">
  <img src="assets/progress/climb.light.svg" width="800" alt="Running total of public contributions over the last 12 months: 45 in the first six months, 628 by 23 Dec. The July and August 2026 internship at Asite is shaded. Dots mark 11 new public repos, including Academic Resource Hub, Hacker House Goa, AEGIS and NIRIKSHA, and VoxPlan.">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/progress/mix.dark.svg">
  <img src="assets/progress/mix.light.svg" width="800" alt="Share of code in my public repos by bytes: JavaScript 56.5%, Python 26.3%, Jupyter Notebook 6.2%, CSS 5.4%, TypeScript 4.7%, Other 1%. Contributions by weekday over the last 12 months: Mon 47, Tue 92, Wed 91, Thu 134, Fri 112, Sat 109, Sun 43.">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/divider.dark.svg">
  <img src="assets/divider.light.svg" width="100%" alt="">
</picture>

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/footer.dark.svg">
  <img src="assets/footer.light.svg" width="100%" alt="Let's build something. Say hi on LinkedIn or DEV.to.">
</picture>

<sub>Every card here is an SVG generated from one script in this repo. No trackers, no third-party image hosts.</sub>

</div>
