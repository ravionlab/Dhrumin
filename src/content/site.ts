// ════════════════════════════════════════════════════════════════
// Site copy — profile, vision, console answers, live feed,
// experience and toolbox.
// Items marked TODO(dhrumin) need his own words before launch.
// ════════════════════════════════════════════════════════════════

import type { AskEntry, Direction, ExperienceItem, LiveEvent } from './types';

export const profile = {
  name: 'Dhrumin Upadhyay',
  handle: 'dhrumin.upadhyay',
  role: 'AI engineer · student · founder of Ravion Lab',
  // TODO(dhrumin): rewrite the thesis in your own words.
  thesis:
    'I take AI from a demo to something that runs in the real world — and I write down what breaks along the way.',
  email: 'dhruminupadhyay100@gmail.com',
  links: {
    github: 'https://github.com/Dhrumin10',
    x: 'https://x.com/Dhrumin1000',
    // The old ravionlab.com still shows the retired "Agentic AI Innovation
    // Studio" copy, so nothing links here until the new site is live.
    lab: 'https://ravionlab.com/',
  },
};

export const vision = {
  heading: 'Where I’m heading',
  intro:
    'Two directions I’m walking toward over the next one to three years. Every paper I read and every project I build points at one of them.',
  goal: 'Looking for early-stage teams working in these areas — the place I can grow fastest.',
  // TODO(dhrumin): a third direction was mentioned — add it here when it's written.
  directions: [
    {
      id: 'edge-robotics',
      title: 'Edge robotics',
      summary:
        'Taking machine learning out of the data centre and into physical environments — and what that changes about how models are built, compressed and trusted.',
      now: 'Building a vision-language-action (VLA) project.',
    },
    {
      id: 'agentic-infra',
      title: 'Agentic infrastructure for the new web',
      summary:
        'How language-model systems work together — and how frontier models are actually made: the training and post-training pipelines, reinforcement learning, and the experiments that move results.',
      now: 'Reading the agent and post-training literature; building this site’s own agent.',
    },
  ] satisfies Direction[],
};

/**
 * Homepage "Ask RAV" console — curated until the live agent ships.
 * `keywords` let a typed question find the right curated answer.
 */
export const homeAsk: AskEntry[] = [
  {
    q: 'What has he shipped?',
    keywords: ['shipped', 'built', 'projects', 'project', 'work', 'kavach', 'portfolio', 'made', 'live', 'demo', 'best'],
    steps: ['→ reading projects', '→ checking github'],
    answer:
      'Kavach — an AI that detects potholes from street photos and routes them to repair crews. A fine-tuned YOLOv8 model behind a React front end and an Express API, deployed on a zero budget. It’s live. Before that: RAV, a personal research agent on a fine-tuned Mistral-7B, used through Telegram.',
    links: [
      { label: 'Kavach', href: '/projects/kavach-ai-powered-civic-infrastructure-platform' },
      { label: 'RAV', href: '/projects/rav-personal-ai-research-agent' },
    ],
  },
  {
    q: 'What is he building right now?',
    keywords: ['now', 'current', 'currently', 'building', 'working', 'vla', 'robotics', 'robot', 'ongoing', 'latest'],
    steps: ['→ reading live activity'],
    answer:
      'A vision-language-action (VLA) project — his first step toward edge robotics. The write-up and the paper trail behind it are being added as the build moves.',
    links: [{ label: 'VLA project', href: '/projects/vla-vision-language-action' }],
  },
  {
    q: 'Where is he heading?',
    keywords: ['heading', 'future', 'goal', 'goals', 'vision', 'plan', 'direction', 'next', 'agentic', 'infrastructure', 'edge'],
    steps: ['→ reading vision'],
    answer:
      'Two directions: edge robotics, and agentic infrastructure for the new web — including how frontier models are trained and post-trained. He’s looking for early-stage teams in those areas.',
    links: [{ label: 'Where I’m heading', href: '/#vision' }],
  },
  {
    q: 'Is he open to work?',
    keywords: ['hire', 'hiring', 'job', 'jobs', 'role', 'available', 'availability', 'open', 'intern', 'internship', 'work', 'contact', 'email', 'reach'],
    steps: ['→ checking availability'],
    answer:
      'He’s looking for early-stage teams working on edge robotics or agentic infrastructure — the kind of place he can grow fastest. The quickest way to reach him is the email at the bottom of this page.',
    links: [{ label: 'Contact', href: '/#contact' }],
  },
  {
    q: 'What is RAV?',
    keywords: ['rav', 'agent', 'who', 'assistant', 'bot', 'chatbot', 'mistral', 'telegram'],
    steps: ['→ reading RAV'],
    answer:
      'RAV is his personal AI research agent — a Mistral-7B fine-tuned with QLoRA, with retrieval and a Telegram interface. This console is named after it. For now it answers by looking up the projects and paper notes on this site; the live agent is on its way.',
    links: [{ label: 'RAV project', href: '/projects/rav-personal-ai-research-agent' }],
  },
  {
    q: 'What is Ravion Lab?',
    keywords: ['ravion', 'lab', 'agency', 'company', 'startup', 'business', 'founder', 'audit', 'audits', 'consulting', 'services', 'automate'],
    steps: ['→ reading Ravion Lab'],
    answer:
      'Ravion Lab is how he works with businesses. He works the way a forward-deployed engineer does: he learns how a team works and which tools it uses, finds where AI actually saves time, then builds that automation. Experiments and write-ups run alongside.',
    links: [{ label: 'Talk to him', href: '/#contact' }],
  },
];

/** What the console says when a typed question has no curated answer yet. */
export const askFallback: Omit<AskEntry, 'q'> = {
  steps: ['→ searching the projects and paper notes on this site'],
  answer:
    'That isn’t in his notes yet. I only answer from what’s written on this site, so I won’t guess. Try one of the questions below, or ask Dhrumin directly.',
  links: [{ label: 'Email Dhrumin', href: '/#contact' }],
};

// Real, dated events only — no fabricated activity.
export const liveEvents: LiveEvent[] = [
  { name: 'Portfolio v3', event: 'redesign shipped · light and dark themes', date: 'Dec 2026' },
  { name: 'Ask RAV', event: 'answers from every project and paper note', date: 'Dec 2026', href: '/#ask' },
  { name: 'Research program', event: '10 projects, coming soon', date: 'Dec 2026', href: '/projects' },
  { name: 'VLA project', event: 'in progress · edge robotics', date: 'Sep 2026', href: '/projects/vla-vision-language-action' },
  { name: 'Kavach', event: 'shipped · live demo', date: '2026', href: '/projects/kavach-ai-powered-civic-infrastructure-platform' },
];

export const experience: ExperienceItem[] = [
  {
    role: 'Founder',
    org: 'Ravion Lab',
    period: '2024 — now',
    detail: 'AI audits for businesses: learn how a team works and which tools it uses, then automate the parts AI can actually do.',
  },
  {
    role: 'AI Engineer Intern',
    org: 'Shelter4u',
    period: 'May — Jul 2025',
    detail: 'Built AI automation that cut manual operations work by 40%.',
  },
  {
    role: 'Runner-up',
    org: 'Parul University Hackathon',
    period: '2025',
    detail: 'SafeMADS, an AI medical companion, among 100+ teams.',
  },
  {
    role: 'Independent research',
    org: 'Personal',
    period: '2023 — now',
    detail: 'Privacy-first AI, voice assistants, research tools.',
  },
];

export const toolbox: { area: string; items: string[] }[] = [
  { area: 'ML / AI', items: ['PyTorch', 'TensorFlow', 'Transformers', 'Hugging Face', 'scikit-learn', 'YOLOv8', 'Whisper'] },
  { area: 'Languages', items: ['Python', 'C++', 'TypeScript', 'JavaScript'] },
  { area: 'Frameworks', items: ['React', 'Next.js', 'FastAPI', 'Flask', 'Node.js'] },
  { area: 'Ship', items: ['Google Cloud', 'AWS', 'Netlify', 'Git', 'Shopify'] },
];
