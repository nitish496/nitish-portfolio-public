// Portfolio content, fact-checked against local repos, certificate PDFs and the previous site.
// verified: 'code' = seen in source/tests; 'readme' = claimed in the repo's docs only;
// 'self-reported' = no repo available, text reused from the previous site without new claims.
// Evidence paths are relative to the local clones under github.com/nitish496.

const MAIL = 'nitish.25bca7459@vitapstudent.ac.in';
const contact = (subject) => `mailto:${MAIL}?subject=${encodeURIComponent(subject)}`;

export const profile = {
  name: 'T. Nitish Venkateswara Chowdary',
  role: 'AI/ML student building AI agents that ask before they act',
  university: 'VIT-AP University',
  degree: 'B.Tech CSE (AI & ML)',
  years: '2025–29',
  status: 'open to AI/ML internships',
  roles: [
    'AI/ML student at VIT-AP',
    'builds human-in-the-loop AI workflows',
    'backend systems with tests',
    'AI/ML intern, ApnoAI (Nov 2026)',
  ],
  intro:
    "I study AI and ML at VIT-AP and spend most of my free time building agents: a voice assistant for my own day, automation that waits for a person's approval before it runs, and the backends and tests behind them. I build with AI tools too: several of these projects were made together with Claude Code, and each role line says which parts I did myself. Each project below says plainly what is finished, what is still in progress and what you can check in the code.",
  email: MAIL,
  links: {
    github: 'https://github.com/nitish496',
    linkedin: 'https://www.linkedin.com/in/nitish-tammineedi-3aa103376/',
    instagram: 'https://www.instagram.com/nitish.tammineedi/',
  },
};

/* The six builds that get the big stacked cards, in page order. Everything else goes to "More builds". */
export const topBuilds = ['jarvis', 'ai-career-copilot', 'cwt-x-sentiment-agent', 'harbor-downloads', 'still-photo-archive', 'sprinix'];

/* Three numbers per top build, shown as the outcome strip on its card. Every figure comes from
   the case study below (test counts from the repos, the rest from the code or the demo). */
export const outcomes = {
  jarvis: [['37 s', 'launch demo on video'], ['6', 'apps it works across'], ['2', 'models: cloud and local']],
  'ai-career-copilot': [['0–100', 'ATS score as strict JSON'], ['3', 'Gemini models with fallback'], ['0', 'API keys in the browser']],
  'cwt-x-sentiment-agent': [['26', 'pytest tests'], ['n+1…n+5', 'forecast horizons'], ['5-day', 'purge between folds']],
  'harbor-downloads': [['19', 'Node tests, security included'], ['3', 'download types'], ['2', 'clients: web and Android']],
  'still-photo-archive': [['4', 'Vitest tests'], ['1', 'API request; filters add none'], ['30', 'photos per load']],
  sprinix: [['99', 'backend unit tests'], ['6', 'allow-listed actions'], ['0', 'generated code executed']],
};

/* On each build's card: one plain sentence, what happens in three steps (the 3D set acts them out), three facts. */
export const cards = {
  jarvis: ['A voice assistant that lives on my Mac and asks before doing anything sensitive.',
    ['It wakes when I say “Hey Jarvis”', 'It reads me the news, my new mail and the day’s events', 'It asks before it sends a reply'],
    [['37 s', 'demo video'], ['6', 'apps it works across'], ['2', 'models, cloud and local']]],
  'ai-career-copilot': ['Scores a résumé against a job post and explains what is missing.',
    ['It reads the résumé and the job post side by side', 'It scores the match from 0 to 100', 'It lists the missing keywords and three things to fix'],
    [['0–100', 'match score'], ['3', 'Gemini models, with fallback'], ['0', 'API keys in the browser']]],
  'cwt-x-sentiment-agent': ['Built to test whether posts on X help predict Bitcoin. So far it has run on sample posts only.',
    ['It takes daily Bitcoin prices and a set of posts from X', 'It scores the mood of every post', 'It trains on the past, skips five days, then tests itself'],
    [['26', 'tests'], ['5 days', 'forecast ahead'], ['5 days', 'gap between train and test']]],
  'harbor-downloads': ['A download manager that runs on my Mac, with an Android app.',
    ['I add a link or a torrent from any device at home', 'The Mac downloads it and remembers it after a restart', 'The Android app saves it on the phone, tested on emulators so far'],
    [['19', 'tests, security included'], ['3', 'download types'], ['2', 'apps: web, and Android in testing']]],
  'still-photo-archive': ['A photo gallery you can filter by photographer, with saved favourites.',
    ['It loads 30 photos', 'You filter them by photographer', 'Your favourites are still there after a reload'],
    [['30', 'photos per load'], ['1', 'API request per load'], ['4', 'tests']]],
  sprinix: ['Automates small CSV jobs using six approved actions.',
    ['You build a plan from six allowed actions', 'You read the plan and approve it', 'It runs step by step and saves after each one'],
    [['99', 'tests'], ['6', 'allowed actions'], ['0', 'generated code executed']]],
};

/* What the screen in the skills section shows for each key: where the tool was used, and for what. */
export const usedFor = {
  Python: [['jarvis', 'The assistant itself, from the wake word to the reply'], ['sprinix', 'The backend that checks and runs every plan'], ['cwt-x-sentiment-agent', 'The whole pipeline, from prices to forecasts'], ['wellbeing-companion', 'A check-in chat on Gemini']],
  pandas: [['cwt-x-sentiment-agent', 'Daily price and mood tables that feed the model'], ['apnoai-internship', 'Exploratory data analysis']],
  'scikit-learn': [['cwt-x-sentiment-agent', 'Ridge models, retrained on every test window']],
  'Gemini API': [['jarvis', 'The cloud model behind the voice'], ['ai-career-copilot', 'Reads both papers and returns the score'], ['sprinix', 'Plan drafting, tested with mock replies and not switched on yet'], ['wellbeing-companion', 'Writes the replies']],
  'Prompt engineering': [['ai-career-copilot', 'A scoring prompt that may never invent experience'], ['apnoai-internship', 'Gemini prompts that return structured JSON']],
  FastAPI: [['sprinix', 'Sign-in, per-user records and saved runs']],
  TypeScript: [['harbor-downloads', 'The server and the web app'], ['sprinix', 'The review screens'], ['vision-ballot', 'Frontend and backend']],
  React: [['still-photo-archive', 'The gallery, its filter and its favourites'], ['harbor-downloads', 'The web app, on Next.js'], ['sprinix', 'The screens where you review and run a plan']],
  SQLite: [['harbor-downloads', 'Download history that survives a restart'], ['sprinix', 'Workflows, runs and reports'], ['cwt-x-sentiment-agent', 'Prices, posts and features'], ['vision-ballot', 'The votes']],
  Git: [['git-fundamentals', '18 hands-on levels, typed as real commands'], ['leetcode', 'My Java solutions, added as I solve them']],
};

/* The short version for recruiters (the résumé page and the skill filters use it). */
export const hire = {
  headline: 'AI/ML intern who builds agents with guardrails, and tests them.',
  lookingFor: 'AI/ML internships',
  tools: ['Python', 'pandas', 'scikit-learn', 'Gemini API', 'Prompt engineering', 'FastAPI', 'TypeScript', 'React', 'SQLite', 'Git'],
  resume: 'resume.html',
};

/* Skills, with proof: each capability is backed by projects (p) or certificates (c),
   one concrete outcome each, taken from the case studies and certificates in this file. */
export const capabilities = [
  {
    id: 'agents', title: 'LLM agents with guardrails',
    tools: ['Gemini API', 'Prompt engineering', 'Python', 'Voice'],
    proof: [
      { p: 'jarvis', what: 'Voice agent across mail, WhatsApp, calendar and files that asks before every sensitive action and holds drafted replies for approval.' },
      { p: 'sprinix', what: 'Gemini planner only proposes a draft; it is validated against a six-action allow-list and never runs generated code.' },
      { p: 'ai-career-copilot', what: 'Strict-JSON scoring prompt with a rule never to invent experience, plus fallback across three Gemini models.' },
    ],
  },
  {
    id: 'ml', title: 'Machine learning and evaluation',
    tools: ['pandas', 'scikit-learn', 'VADER', 'Model evaluation', 'Python'],
    proof: [
      { p: 'cwt-x-sentiment-agent', what: 'Ridge forecasts for n+1 to n+5 on X sentiment features, expanding walk-forward folds with a 5-day purge, compared with a random-walk baseline.' },
      { c: 'apnoai-internship', what: 'EDA with pandas and train/test evaluation with confusion matrices in a mentor-reviewed capstone.' },
      { c: 'oci-ai-foundations', what: 'Oracle Cloud Infrastructure AI Foundations Associate, valid until July 2028.' },
    ],
  },
  {
    id: 'backend', title: 'Backends and APIs',
    tools: ['FastAPI', 'Node.js', 'SQLite', 'Supabase', 'Python', 'TypeScript'],
    proof: [
      { p: 'sprinix', what: 'FastAPI service with Supabase JWT verification, per-user records and runs that checkpoint after every step.' },
      { p: 'harbor-downloads', what: 'Node.js server driving aria2, with public-address-only fetching, pinned DNS and transfers restored after a restart.' },
      { p: 'ai-career-copilot', what: 'Vercel serverless function that keeps the Gemini key on the server and retries on 429 and 503.' },
    ],
  },
  {
    id: 'testing', title: 'Testing and safety',
    tools: ['pytest', 'Vitest', 'Testing Library', 'Python', 'TypeScript'],
    proof: [
      { p: 'sprinix', what: '99 backend unit tests across 11 files, covering the engine, auth, recovery and safety limits.' },
      { p: 'cwt-x-sentiment-agent', what: '26 pytest tests across providers, features, modelling, storage and reporting.' },
      { p: 'harbor-downloads', what: '19 Node tests, including path-traversal, symlink and private-IP checks.' },
      { p: 'still-photo-archive', what: '4 Vitest and Testing Library tests for loading, errors, filtering and favourites.' },
    ],
  },
  {
    id: 'frontend', title: 'Frontend and mobile',
    tools: ['React', 'TypeScript', 'Next.js', 'Android', 'Java'],
    proof: [
      { p: 'still-photo-archive', what: 'React fetch hook that cancels on unmount, with plain loading and error states.' },
      { p: 'harbor-downloads', what: 'Next.js interface plus a native Android app (Java, libtorrent4j) that downloads to the phone.' },
      { p: 'aura', what: 'Offline Android music player on Media3 with playlists and home-screen controls.' },
    ],
  },
  {
    id: 'ship', title: 'Shipping and cloud',
    tools: ['Vercel', 'Git', 'Oracle Cloud'],
    proof: [
      { p: 'vision-ballot', what: 'Coursework prototype deployed live on Vercel, frontend and backend by me.' },
      { c: 'oci-foundations', what: 'Oracle Cloud Infrastructure Foundations Associate, valid until July 2028.' },
      { c: 'git-fundamentals', what: 'GitMastery Git Fundamentals: 18 hands-on levels typed as real Git commands.' },
    ],
  },
];

export const projects = [
  {
    id: 'sprinix',
    title: 'SPRINIX',
    old: false,
    status: 'prototype',
    tags: ['ai', 'backend', 'web'],
    stack: ['Python', 'FastAPI', 'SQLite', 'React', 'TypeScript', 'Vite', 'Supabase', 'Gemini'],
    summary:
      'Reviewable automation for small CSV workflows built from a fixed allow-list of six actions. Drafts can be checked without running, every run needs explicit approval, and an interrupted run resumes only after review. A Gemini planner for plain-English requests is implemented but not yet tested with a live key.',
    caseStudy: {
      problem: 'Letting a language model automate data tasks is risky if it can run whatever code it generates.',
      approach:
        'A FastAPI backend accepts workflows of up to 20 ordered steps built from six allow-listed actions (load_csv, filter_rows, sort_rows, calculate_stats, generate_report, if_else); it never runs model-generated Python, shell commands or expressions. Drafts can be validated without running, and execution only proceeds when approval is the literal JSON boolean true. The optional Gemini planner only proposes a draft, which is validated against the action registry and always returned unapproved. A React/Vite frontend handles Supabase sign-in, prompt, review, run and results.',
      highlights: [
        'Fixed allow-list of 6 actions with dependency and branch validation; no generated code is executed',
        'Runs checkpoint after every step; after a restart an interrupted run becomes a visible failure and resumes only after review and approval',
        'Supabase JWT verification (JWKS) with workflows, runs and reports scoped per user; another user\'s records return 404',
        'Hard limits on CSV size (5 MB, 20,000 rows, 128 columns), report size and run logs',
        '99 backend unit tests across 11 files (engine, API, auth, planner, recovery, interruption, safety limits)',
      ],
      role: 'I came up with the idea and the safety rules, wrote the backend and set up the deployment. The frontend and the tests were built with Claude Code.',
      next: 'Verify the Gemini planner against a live key; it is implemented and covered by mocked tests but stays disabled until the free tier is confirmed.',
    },
    links: { repo: 'https://github.com/nitish496/SPRINIX-public', live: null, contact: contact('SPRINIX') },
    evidence: [
      'sprinix/README.md',
      'sprinix/CODE.md',
      'sprinix/backend/contracts.py',
      'sprinix/backend/engine.py',
      'sprinix/backend/planner.py',
      'sprinix/backend/auth.py',
      'sprinix/backend/storage.py',
      'sprinix/backend/tests/',
      'sprinix/frontend/src/App.tsx',
      'sprinix/render.yaml',
      'sprinix/frontend/vercel.json',
    ],
    verified: 'code',
  },
  {
    id: 'jarvis',
    title: 'Jarvis',
    old: false,
    status: 'prototype',
    tags: ['ai'],
    stack: ['Python', 'Gemini', 'Voice agents', 'Automation', 'Memory'],
    summary:
      'A voice assistant that lives on my Mac. Say "Hey Jarvis" and it gives a morning briefing. It asks before doing anything sensitive.',
    caseStudy: {
      problem: 'Day-to-day messages, calendar, files and tasks are spread across many apps, and an assistant that acts on them must not do anything sensitive on its own.',
      approach:
        'Sensitive actions wait for my confirmation, and replies drafted while I am away are held until I approve them.',
      highlights: [
        'Wakes on "Hey Jarvis" and gives a morning briefing: headlines, new mail and what needs a reply, and the day\'s events',
        'Plays music by artist, adds tasks with due dates and checks things like disk space',
        'Works across mail, WhatsApp, calendar, files, music and tasks',
        'Switches between a cloud model and a local one',
      ],
      role: 'I built all of it myself: the idea and plan, voice listening and speaking, the mail, WhatsApp and calendar connections, the ask-before-acting rules, the cloud and local model switch, and the testing. There is no public repository, so the demo video is the proof.',
      next: null,
    },
    links: { repo: 'https://github.com/nitish496/jarvis-assistant', live: null, contact: contact('Jarvis') },
    demo: { video: 'assets/jarvis-demo.mp4', poster: 'assets/jarvis-demo.jpg', label: 'Jarvis launch demo, 37 seconds', length: 36.5, parts: [[0, 'Wake up'], [5.4, 'Briefing'], [14.6, 'On Mac'], [19.4, 'Tasks'], [25.4, 'System']], link: 'https://github.com/nitish496/Nitish#jarvis-live-demo', linkLabel: 'Live demo: see what Jarvis can do' },
    evidence: ['Demo video of Jarvis running on my Mac (37 seconds)'],
    verified: 'self-reported',
  },
  {
    id: 'cwt-x-sentiment-agent',
    title: 'CWT X Sentiment Agent',
    old: false,
    status: 'in-progress',
    tags: ['ai', 'data'],
    stack: ['Python', 'pandas', 'scikit-learn', 'VADER', 'SQLite', 'pytest'],
    summary:
      'A research pipeline for an internship assessment on whether X sentiment helps predict BTC moves. It covers price ingestion, features and chronological evaluation with purge windows. Synthetic output is labelled as synthetic, and no live results are claimed until real data is run.',
    caseStudy: {
      problem: 'The CrowdWisdomTrading internship assessment asked whether X (Twitter) sentiment helps forecast BTC-USD price moves over the next few days.',
      approach:
        'A Python CLI pulls daily BTC-USD candles from Coinbase, imports X posts from a mapped CSV/JSONL export (or Apify, only with an explicit --live flag), and scores them with VADER into daily sentiment features. Ridge models forecast horizons n+1 to n+5 using expanding chronological folds with a 5-day purge, compared against a random-walk baseline. Reports include predictions, metrics, a cost-aware risk table and two SVG charts.',
      highlights: [
        'Expanding walk-forward evaluation with a 5-day purge window; each fold fits its own imputer, scaler and model',
        'Features use only current or prior prices, and the incomplete current daily candle is excluded',
        'Synthetic fixture output is labelled synthetic; outlook sections without X/news data are reported as unavailable',
        '26 pytest tests covering providers, dataset import, features, modeling, storage and reporting',
        'Secrets stay in a local .env; live scraping and news calls require explicit flags',
      ],
      role: 'I built all of it: the idea, collecting the X and price data, the prediction model, the reports and charts, and the testing. I made it for the CrowdWisdomTrading internship assessment, where it ran end to end.',
      next: 'Run the evaluation on an approved historical X dataset; real-data metrics are not available yet because no permitted X source or news API keys are configured.',
    },
    links: { repo: 'https://github.com/nitish496/cwt-x-sentiment-agent', live: null, contact: contact('CWT X Sentiment Agent') },
    evidence: [
      'cwt-x-sentiment-agent/README.md',
      'cwt-x-sentiment-agent/WORK_LOG.md',
      'cwt-x-sentiment-agent/src/cwt_agent/modeling.py',
      'cwt-x-sentiment-agent/src/cwt_agent/features.py',
      'cwt-x-sentiment-agent/src/cwt_agent/providers.py',
      'cwt-x-sentiment-agent/src/cwt_agent/cli.py',
      'cwt-x-sentiment-agent/tests/',
      'cwt-x-sentiment-agent/pyproject.toml',
    ],
    verified: 'code',
  },

  // ---------- strongest verified ----------
  {
    id: 'harbor-downloads',
    title: 'Harbor Downloads',
    old: false,
    status: 'shipped',
    tags: ['backend', 'web', 'mobile'],
    stack: ['TypeScript', 'Node.js', 'Next.js', 'React', 'aria2', 'SQLite', 'Java', 'Android'],
    summary:
      'A personal download manager hosted on a Mac: direct links, magnets and torrents, resume after restart, and a native Android app (tested on emulators) that downloads torrents straight to the phone.',
    caseStudy: {
      problem: 'I wanted one private place to run direct, magnet and torrent downloads from any device at home, without a subscription service.',
      approach:
        'A Node.js server with a Next.js interface runs on the Mac, drives aria2 for torrents and handles direct HTTP downloads itself, keeping history in SQLite (node:sqlite). Access is by a generated private key over trusted Wi-Fi. A separate native Android app (Java, libtorrent4j) saves torrent metadata first and downloads payloads to the phone only when asked.',
      highlights: [
        'Direct URL fetches are limited to public addresses, with pinned DNS and redirect checks; loopback, private and metadata IPs are blocked',
        'File containment rejects path traversal and symlink escapes',
        'Restarts restore transfer records; torrents are reattached even when the aria2 GID changes',
        'Progress labels never show a made-up percentage for metadata-only or unknown-size transfers',
        '19 Node tests across security, shared library, torrent recovery and transfer display; Android tested on emulators only',
      ],
      role: 'I came up with the idea and the plan, and built the Mac server, the web page and the Android app. The security layer and the tests were built with Claude Code.',
      next: 'Physical-phone verification and shared cloud sync are still open, as noted in the Android verification log.',
    },
    links: { repo: 'https://github.com/nitish496/harbor-downloads', live: null, contact: contact('Harbor Downloads') },
    evidence: [
      'harbor-downloads/README.md',
      'harbor-downloads/package.json',
      'harbor-downloads/src/lib/engine.ts',
      'harbor-downloads/src/lib/security.ts',
      'harbor-downloads/src/lib/store.ts',
      'harbor-downloads/src/lib/security.test.ts',
      'harbor-downloads/src/lib/shared-library.test.ts',
      'harbor-downloads/src/lib/torrent-recovery.test.ts',
      'harbor-downloads/src/lib/transfer-display.test.ts',
      'harbor-downloads/android/README.md',
      'harbor-downloads/android/verification.md',
    ],
    verified: 'code',
  },
  {
    id: 'ai-career-copilot',
    title: 'AI Career Copilot',
    old: false,
    status: null,
    tags: ['ai', 'web'],
    stack: ['JavaScript', 'Gemini', 'Vercel'],
    summary:
      'A résumé analyser that scores a résumé against a job description and explains the gaps. Its prompt tells the model never to invent experience, so every strength and keyword has to come from the résumé itself.',
    caseStudy: {
      problem: 'Students applying for internships rarely know how closely a résumé matches a specific job description, or what to change.',
      approach:
        'A single-page frontend sends the résumé and job description to a Vercel serverless function, which keeps the Gemini API key on the server. The prompt follows a ROLE / TASK / FORMAT / RULES structure and asks for strict JSON: a 0–100 ATS score, a summary, strengths, missing keywords and three improvements. The page renders the score ring and lists.',
      highlights: [
        'API key stays server-side in a Vercel function, never in the browser',
        'Explicit scoring rubric (85–100, 65–84, 40–64, 0–39) and a rule never to invent experience, skills or numbers',
        'Missing keywords must appear in the job description and not in the résumé',
        'Falls back across three Gemini models and retries on 429/503 responses',
      ],
      role: 'I built all of it: the idea, the AI part that reads the résumé, the web page, the deployment and the testing.',
      next: null,
    },
    links: { repo: 'https://github.com/nitish496/ai-career-copilot', live: null, contact: null },
    evidence: ['ai-career-copilot/api/analyze.js', 'ai-career-copilot/index.html'],
    verified: 'code',
  },
  {
    id: 'still-photo-archive',
    title: 'STILL Photo Archive',
    old: false,
    status: 'shipped',
    tags: ['web'],
    stack: ['React', 'Vite', 'Tailwind CSS', 'Vitest'],
    summary:
      'A React gallery that pulls 30 photographs, filters them by photographer and saves favourites in the browser. It starts from a double-click macOS launcher.',
    caseStudy: {
      problem: 'A front-end assignment: build a photo gallery from the Picsum API with search and favourites.',
      approach:
        'A custom hook fetches 30 photos from Picsum with an AbortController and clear loading and error states. Search filters the loaded photos by author without another request, and favourites are kept in localStorage. A macOS .command launcher starts Vite on a fixed port and opens the browser.',
      highlights: [
        'Fetch hook cancels on unmount and shows a plain error message when the service fails',
        'Photographer filter runs on loaded data without extra API calls',
        'Favourites persist in localStorage and survive reloads',
        '4 Vitest + Testing Library tests for loading, errors, filtering and favourites',
      ],
      role: 'I built all of it: the design and layout, loading the photos, the search filter, saving favourites and the testing.',
      next: null,
    },
    links: { repo: 'https://github.com/nitish496/still-photo-archive', live: null, contact: null },
    evidence: [
      'still-photo-archive/README.md',
      'still-photo-archive/src/hooks/useFetchPhotos.js',
      'still-photo-archive/src/App.jsx',
      'still-photo-archive/src/App.test.jsx',
      'still-photo-archive/Start Still.command',
    ],
    verified: 'code',
  },
  {
    id: 'wellbeing-companion',
    title: 'Wellbeing Companion',
    old: false,
    status: null,
    tags: ['ai'],
    stack: ['Python', 'Gemini'],
    summary:
      'A small Python check-in chat on Gemini. The API key is typed with hidden input, the system prompt keeps replies supportive and non-diagnostic, and the README says it is not a therapist. Each message is sent on its own, without earlier turns.',
    caseStudy: {
      problem: 'A first, easy-to-read AI project: a gentle check-in chat told to stay supportive and not diagnose.',
      approach:
        'A small terminal loop reads the Gemini API key with getpass, then sends each message to Gemini with a short system guide: listen kindly, ask one gentle question at a time, do not diagnose, and point to emergency services if someone is in danger. Typing quit ends the chat.',
      highlights: [
        'API key entered with hidden input and never written to the project',
        'System guide keeps replies supportive and non-diagnostic',
        'README states clearly it is not a therapist or crisis service',
        'Kept deliberately small (one file) so it is easy to learn from',
      ],
      role: 'I built all of it as a learning project: the idea, the chat loop in Python, the rules that keep replies gentle and safe, and the testing.',
      next: null,
    },
    links: { repo: 'https://github.com/nitish496/wellbeing-companion', live: null, contact: contact('Wellbeing Companion') },
    evidence: ['wellbeing-companion/main.py', 'wellbeing-companion/README.md'],
    verified: 'code',
  },
  {
    id: 'leetcode',
    title: 'LeetCode Practice',
    old: false,
    status: 'in-progress',
    tags: ['dsa'],
    stack: ['Java', 'Data Structures', 'Algorithms'],
    summary:
      'My Java solutions, added as I solve them. LeetHub v2 syncs each accepted solution to GitHub and updates a topic index.',
    caseStudy: {
      problem: 'Building DSA fluency in Java for coding interviews.',
      approach:
        'Problems are solved on LeetCode in Java. LeetHub v2 pushes each accepted solution to GitHub with its problem statement and updates a topic index in the README.',
      highlights: [
        'Every solution is in Java, one folder per problem with the problem statement',
        'Automatic sync to GitHub through LeetHub v2',
        'Topic index covers arrays, hash tables, two pointers, sorting, binary search, matrix, greedy, bit manipulation and more',
      ],
      role: 'I solve the problems myself; the sync is automated.',
      next: null,
    },
    links: { repo: 'https://github.com/nitish496/leetcode', live: null, contact: null },
    evidence: ['leetcode/README.md', 'leetcode/0001-two-sum/0001-two-sum.java'],
    verified: 'code',
  },

  // ---------- self-reported (no local repo) ----------
  {
    id: 'aura',
    title: 'AURA',
    old: false,
    status: null,
    tags: ['mobile'],
    stack: ['Java', 'Android', 'Media3'],
    summary:
      'A native offline Android music player with local libraries, playlists, album-art playback and home-screen controls.',
    caseStudy: {
      problem: 'A music player for songs stored on the phone, with no streaming account needed.',
      approach: 'A native Android app in Java using Media3 for playback of the local library.',
      highlights: ['Offline local libraries and playlists', 'Album-art playback screen', 'Home-screen controls'],
      role: 'I built all of it: the idea, the music library and player, the look and home screen, widgets and notifications, and the testing.',
      next: null,
    },
    links: { repo: 'https://github.com/nitish496/AURA', live: null, contact: null },
    evidence: ['nitish-portfolio/index.html (AURA card)'],
    verified: 'self-reported',
  },
  {
    id: 'semester-console',
    title: 'Semester Console',
    old: false,
    status: null,
    tags: ['web'],
    stack: ['JavaScript', 'Vite'],
    summary: 'A personal study dashboard for daily plans and semester coursework.',
    caseStudy: {
      problem: 'Daily plans and semester work were scattered.',
      approach: 'A JavaScript and Vite dashboard that keeps daily planning and semester work in one place.',
      highlights: ['Daily planning and semester work in one view'],
      role: 'I built all of it: the idea, the daily plan and coursework screens, saving progress, the deployment and the testing.',
      next: null,
    },
    links: { repo: 'https://github.com/nitish496/semester-console', live: null, contact: contact('Semester Console') },
    evidence: ['nitish-portfolio/index.html (Semester Console card)'],
    verified: 'self-reported',
  },
  {
    id: 'rent-tracker',
    title: 'Rent Tracker',
    old: false,
    status: null,
    tags: ['web', 'backend'],
    stack: ['Apps Script', 'Google Sheets'],
    summary: 'A tap-to-record rent ledger with monthly dues carry-forward, payment timestamps, and spreadsheet exports.',
    caseStudy: {
      problem: 'Tracking monthly rent and unpaid dues by hand is error-prone.',
      approach: 'A Google Apps Script app backed by Google Sheets that records payments with a tap.',
      highlights: ['Monthly dues carry forward', 'Payment timestamps', 'Spreadsheet exports'],
      role: 'I built all of it: the idea, recording payments, carrying monthly dues forward, spreadsheet exports and the testing.',
      next: null,
    },
    links: { repo: 'https://github.com/nitish496/rent-tracker', live: null, contact: null },
    evidence: ['nitish-portfolio/index.html (Rent Tracker card)'],
    verified: 'self-reported',
  },
  {
    id: 'vision-ballot',
    title: 'Vision Ballot',
    old: false,
    status: null,
    tags: ['backend', 'web'],
    stack: ['TypeScript', 'Express', 'SQLite'],
    summary: 'An election coursework prototype with role-based access, election workflows, and simulated verification.',
    caseStudy: {
      problem: 'Coursework: model how an election system handles roles and workflows.',
      approach: 'A TypeScript and Express backend with SQLite storage.',
      highlights: ['Role-based access', 'Election workflows', 'Simulated (not real) voter verification'],
      role: 'Built with friends for my second-year ECA project. I did the frontend and backend; my friends did the design and hardware.',
      next: null,
    },
    links: { repo: 'https://github.com/nitish496/vision-ballot-public', live: 'https://vision-ballot.vercel.app', contact: contact('Vision Ballot') },
    evidence: ['nitish-portfolio/index.html (Vision Ballot card)'],
    verified: 'self-reported',
  },

  // ---------- old experiments ----------
  {
    id: 'spotify-ai-terminal',
    title: 'Spotify AI Terminal',
    old: true,
    status: 'archived',
    tags: ['ai'],
    stack: ['Python', 'Spotify API'],
    summary: 'Picks music from the command line using plain-language requests.',
    caseStudy: {
      problem: 'Picking music from the terminal with plain language.',
      approach: 'A Python command-line tool using the Spotify API.',
      highlights: ['Natural-language music curation from the command line'],
      role: 'Early experiment; self-reported.',
      next: null,
    },
    links: { repo: null, live: null, contact: null },
    evidence: ['nitish-portfolio/index.html (old experiments)'],
    verified: 'self-reported',
  },
  {
    id: 'spotify-ai-agent',
    title: 'Spotify AI Agent',
    old: true,
    status: 'archived',
    tags: ['ai'],
    stack: ['GenAI', 'NLP'],
    summary: 'An AI assistant for personalized music discovery through conversational prompts.',
    caseStudy: {
      problem: 'Discovering music through conversation.',
      approach: 'A generative-AI assistant driven by conversational prompts.',
      highlights: ['Conversational music discovery'],
      role: 'Early experiment; self-reported.',
      next: null,
    },
    links: { repo: null, live: null, contact: null },
    evidence: ['nitish-portfolio/index.html (old experiments)'],
    verified: 'self-reported',
  },
  {
    id: 'gpt-assistant-bot',
    title: 'GPT Assistant Bot',
    old: true,
    status: 'archived',
    tags: ['ai'],
    stack: ['Python', 'OpenAI'],
    summary: 'A conversational AI chatbot integrated with the OpenAI GPT-3.5 API.',
    caseStudy: {
      problem: 'A first conversational chatbot.',
      approach: 'Python chatbot calling the OpenAI GPT-3.5 API.',
      highlights: ['Integrated with the OpenAI GPT-3.5 API'],
      role: 'Early experiment; self-reported.',
      next: null,
    },
    links: { repo: null, live: null, contact: null },
    evidence: ['nitish-portfolio/index.html (old experiments)'],
    verified: 'self-reported',
  },
  {
    id: 'reptile-cursor',
    title: 'Reptile Cursor',
    old: true,
    status: 'archived',
    tags: ['web'],
    stack: ['JavaScript', 'DOM'],
    summary: 'A custom DOM cursor that tracks mouse movement and reacts to hover states.',
    caseStudy: {
      problem: 'A playful custom cursor for the web.',
      approach: 'Plain JavaScript that tracks the mouse and reacts to hover states in the DOM.',
      highlights: ['Tracks mouse movement', 'Reacts to hover states'],
      role: 'Early experiment; self-reported.',
      next: null,
    },
    links: { repo: null, live: null, contact: null },
    evidence: ['nitish-portfolio/index.html (old experiments)'],
    verified: 'self-reported',
  },
];

export const skills = [
  // languages
  { id: 'python', name: 'Python', group: 'language', projects: ['sprinix', 'cwt-x-sentiment-agent', 'wellbeing-companion'], certs: [] },
  { id: 'java', name: 'Java', group: 'language', projects: ['leetcode', 'harbor-downloads', 'aura'], certs: [] },
  { id: 'typescript', name: 'TypeScript', group: 'language', projects: ['harbor-downloads', 'sprinix', 'vision-ballot'], certs: [] },
  { id: 'javascript', name: 'JavaScript', group: 'language', projects: ['ai-career-copilot', 'still-photo-archive', 'semester-console'], certs: [] },
  // frameworks and platforms
  { id: 'react', name: 'React', group: 'framework', projects: ['sprinix', 'still-photo-archive', 'harbor-downloads'], certs: [] },
  { id: 'nextjs', name: 'Next.js', group: 'framework', projects: ['harbor-downloads'], certs: [] },
  { id: 'nodejs', name: 'Node.js', group: 'framework', projects: ['harbor-downloads'], certs: [] },
  { id: 'fastapi', name: 'FastAPI', group: 'framework', projects: ['sprinix'], certs: [] },
  { id: 'supabase', name: 'Supabase', group: 'framework', projects: ['sprinix'], certs: [] },
  { id: 'sqlite', name: 'SQLite', group: 'framework', projects: ['sprinix', 'harbor-downloads', 'cwt-x-sentiment-agent', 'vision-ballot'], certs: [] },
  { id: 'android', name: 'Android', group: 'framework', projects: ['harbor-downloads', 'aura'], certs: [] },
  { id: 'tailwind', name: 'Tailwind CSS', group: 'framework', projects: ['still-photo-archive'], certs: [] },
  // AI and data
  { id: 'gemini-api', name: 'Gemini API', group: 'ai', projects: ['sprinix', 'ai-career-copilot', 'wellbeing-companion', 'jarvis'], certs: ['apnoai-internship'] },
  { id: 'prompt-engineering', name: 'Prompt engineering', group: 'ai', projects: ['ai-career-copilot', 'sprinix'], certs: ['apnoai-internship', 'claude-101', 'ai-fluency'] },
  { id: 'machine-learning', name: 'Machine learning', group: 'ai', projects: ['cwt-x-sentiment-agent'], certs: ['apnoai-internship', 'oci-ai-foundations'] },
  { id: 'pandas', name: 'pandas and EDA', group: 'ai', projects: ['cwt-x-sentiment-agent'], certs: ['apnoai-internship'] },
  { id: 'scikit-learn', name: 'scikit-learn', group: 'ai', projects: ['cwt-x-sentiment-agent'], certs: [] },
  { id: 'model-evaluation', name: 'Model evaluation', group: 'ai', projects: ['cwt-x-sentiment-agent'], certs: ['apnoai-internship'] },
  // tooling
  { id: 'testing', name: 'Automated testing', group: 'tooling', projects: ['sprinix', 'cwt-x-sentiment-agent', 'harbor-downloads', 'still-photo-archive'], certs: [] },
  { id: 'vite', name: 'Vite', group: 'tooling', projects: ['sprinix', 'still-photo-archive', 'semester-console'], certs: [] },
  { id: 'vercel', name: 'Vercel', group: 'tooling', projects: ['ai-career-copilot', 'sprinix'], certs: ['apnoai-internship'] },
  { id: 'git', name: 'Git and GitHub', group: 'tooling', projects: ['cwt-x-sentiment-agent', 'ai-career-copilot', 'still-photo-archive', 'leetcode'], certs: ['git-fundamentals'] },
  { id: 'oracle-cloud', name: 'Oracle Cloud Infrastructure', group: 'tooling', projects: [], certs: ['oci-foundations', 'oci-ai-foundations'] },
];

export const certs = [
  {
    id: 'apnoai-internship',
    title: 'AI/ML Internship Programme',
    issuer: 'ApnoAI',
    kind: 'internship',
    date: '2026-11',
    detail:
      'AI/ML Intern at ApnoAI, a Government of India registered MSME. 1–28 November 2026, four weeks, remote. Mentor-reviewed work including a capstone project. Skills recorded: EDA with pandas, train/test evaluation with confusion matrices, prompt engineering, Gemini API with structured JSON output, and a live AI product on Vercel. Issued 4 December 2026, certificate ID REDACTED.',
    file: null,

    verified: true,
    span: '1–28 Nov 2026 · 4 weeks · remote',
    weeks: 4,

    issued: '4 December 2026',
    about: 'ApnoAI is a Government of India registered MSME.',
    did: [
      'Exploratory data analysis with pandas',
      'Train/test evaluation with confusion matrices',
      'Prompt engineering for the Gemini API with structured JSON output',
      'Shipped a live AI product on Vercel',
      'Mentor-reviewed work, ending in a capstone project',
    ],
    skills: ['pandas', 'Model evaluation', 'Prompt engineering', 'Gemini API', 'Vercel'],
  },
  {
    id: 'inamigos-internship',
    title: 'Machine Learning Intern',
    issuer: 'Inamigos Foundation',
    kind: 'internship',
    date: '2026-10',
    detail: 'Studied machine learning basics, how models work, and research papers.',
    file: null,
    verifyUrl: null,
    verified: false,
    span: '20 Oct – 3 Nov 2026 · 2 weeks · remote',
    weeks: 2,
  },
  {
    id: 'oci-ai-foundations',
    title: 'Oracle Cloud Infrastructure Certified AI Foundations Associate',
    issuer: 'Oracle',
    kind: 'certification',
    date: '2026-07-10',
    detail: 'Issued 10 July 2026, valid until 10 July 2028.',
    file: null,
    verifyUrl: null,
    verified: true,
  },
  {
    id: 'oci-foundations',
    title: 'Oracle Cloud Infrastructure Certified Foundations Associate',
    issuer: 'Oracle',
    kind: 'certification',
    date: '2026-07-10',
    detail: 'Issued 10 July 2026, valid until 10 July 2028.',
    file: null,
    verifyUrl: null,
    verified: true,
  },
  {
    id: 'claude-101',
    title: 'Claude 101',
    issuer: 'Anthropic',
    kind: 'certification',
    date: '2026-04-27',
    detail: 'Certificate of completion, issued 27 April 2026.',
    file: null,
    verifyUrl: null,
    verified: true,
  },
  {
    id: 'ai-fluency',
    title: 'AI Fluency: Framework & Foundations',
    issuer: 'Anthropic',
    kind: 'certification',
    date: null,
    detail: 'Certificate of completion.',
    file: null,
    verifyUrl: null,
    verified: true,
  },
  {
    id: 'git-fundamentals',
    title: 'Git Fundamentals',
    issuer: 'GitMastery',
    kind: 'certification',
    date: '2026-10-28',
    detail: 'Interactive course of 18 hands-on levels across 4 stages, done by typing real Git commands in a simulated repository. Issued 28 October 2026, certificate ID GM-BEG-0XFCZGX.',
    file: null,
    verifyUrl: null,
    verified: true,
  },
];

export const timeline = [
  { tag: '2026-11', title: 'AI/ML intern', meta: 'ApnoAI, a Government of India registered MSME · four weeks, remote · verified certificate' },
  { tag: '2026-10', title: 'Machine Learning intern', meta: 'Inamigos Foundation · two weeks, remote' },
  { tag: 'event', title: 'Participant', meta: 'VIT-AP Hackathon' },
  { tag: '2025–29', title: 'B.Tech CSE (AI & ML)', meta: 'VIT-AP University' },
  { tag: 'club', title: 'Coding department member', meta: 'Microsoft Student Chapter' },
  { tag: 'club', title: 'Member', meta: 'GeeksforGeeks Coding Club' },
  { tag: 'club', title: 'Team member', meta: 'VIT-AP Social Team' },
];

export const inProgress = ['Google Data Analytics certificate'];
