// ========================================================
// Project Data — matches Notion CMS structure
// ========================================================

import type { ContentBlock } from '@/types/blocks';
import { researchProjects } from './researchProjects';

// ─── NEW Story structure (matches Notion page body) ─────

export interface ProjectStoryOverview {
  problem: string;
  solution: string;
  best_result: string;
  dataset: string;
  stack: string;
  built_in: string;
}

export interface ProjectResultRow {
  metric: string;
  baseline: string;
  my_model: string;
}

export interface ProjectStoryLinks {
  github?: string;
  demo?: string;
  dataset?: string;
}

/** Forward-looking plan, for projects that are coming soon or still being built. */
export interface ProjectPlan {
  /** The research question the project answers */
  question?: string;
  /** Environment, data and models */
  setup?: string[];
  /** What I'm trying to learn by building it */
  learning?: string[];
  /** Hard rules the build follows (safety, security) */
  rules?: { title: string; items: string[] };
  /** The way forward, one milestone at a time */
  roadmap?: { step: string; done_when: string; done?: boolean }[];
  /** What "done" means, as numbers */
  success?: string[];
  /** Papers the project builds on */
  papers?: { title: string; href: string }[];
}

/** One dated build-log entry. href = the X / Instagram post or commit it came from. */
export interface BuildUpdate {
  /** ISO date, e.g. 2026-12-09 */
  date: string;
  text: string;
  href?: string;
  source?: 'x' | 'instagram' | 'github' | 'post';
}

export interface ProjectStory {
  overview: ProjectStoryOverview;
  demo_video?: string;
  screenshots?: string[];
  how_it_works: string;
  results: ProjectResultRow[];
  key_insight: string;
  links: ProjectStoryLinks;
  // New template fields (all optional for backwards compatibility)
  hook?: string;
  problem?: string;
  approach?: string;
  how_i_built_it?: string;
  quick_facts?: { key: string; value: string }[];
  // Full block renderer output
  contentBlocks?: ContentBlock[];
  plan?: ProjectPlan;
  updates?: BuildUpdate[];
}

// ─── Project interface ──────────────────────────────────

export interface Project {
  // Identity
  title: string;
  slug: string;
  tagline: string;
  phase: string;
  algorithm: string;
  year: number;

  // Display Controls
  featured: boolean;
  showcase_tag: boolean;
  order: number;
  status: 'complete' | 'in-progress' | 'planned' | 'private' | 'archived';

  // Quick Stats
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  role: string;
  key_result: string;

  // Links (top-level, quick access)
  links: {
    github_url: string;
    demo_url: string;
    notebook_url: string;
  };

  // Technical Details
  stack: string[];
  dataset: string;
  tags: string[];
  employer_signal: string;

  // Story (the narrative — matches Notion page body)
  story: ProjectStory;
}

// ─── Config ─────────────────────────────────────────────

export const DIFFICULTY_CONFIG: Record<string, { color: string; bg: string; border: string }> = {
  Beginner:     { color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
  Intermediate: { color: 'text-amber-400',   bg: 'bg-amber-500/10',   border: 'border-amber-500/20' },
  Advanced:     { color: 'text-rose-400',     bg: 'bg-rose-500/10',     border: 'border-rose-500/20' },
};

export const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  complete:      { label: 'Complete',    color: 'text-emerald-400' },
  'in-progress': { label: 'In Progress', color: 'text-amber-400' },
  planned:       { label: 'Coming soon', color: 'text-muted-foreground' },
  private:       { label: 'Private',     color: 'text-purple-400' },
  archived:      { label: 'Archived',    color: 'text-muted-foreground' },
};

// ─── PROJECT DATA (fallback when Notion is unreachable) ─

export const projectsData: Project[] = [
  {
    // Mirrors the live Notion entry so the site looks the same offline.
    title: 'Kavach — AI-Powered Civic Infrastructure Platform',
    slug: 'kavach-ai-powered-civic-infrastructure-platform',
    tagline: 'An AI that detects potholes from photos — and routes them to repair crews automatically.',
    phase: 'Phase 9 — Frontier Bonus',
    algorithm: 'YOLOv8 Transfer Learning · Object Detection · Bounding Box Regression',
    year: 2026,
    featured: true,
    showcase_tag: true,
    order: -2,
    status: 'complete',
    difficulty: 'Advanced',
    duration: '',
    role: 'Solo Developer',
    key_result: 'Shipped with a live demo',
    links: {
      github_url: 'https://github.com/dhrumin100/angry_bird',
      demo_url: 'https://kavachai.netlify.app/',
      notebook_url: '',
    },
    stack: ['Python', 'YOLOv8', 'React', 'Express.js', 'MongoDB', 'Groq API', 'HuggingFace', 'Netlify', 'Render'],
    dataset: '',
    tags: ['AI/ML', 'Computer Vision', 'Fine-tuning', 'Edge Deployment'],
    employer_signal: '',
    story: {
      overview: {
        problem: 'Potholes are reported slowly and inconsistently, so repairs lag behind the damage.',
        solution: 'A fine-tuned YOLOv8 model detects potholes in street photos; an API and an LLM step route each detection to a repair crew.',
        best_result: 'Shipped end to end with a live demo',
        dataset: '',
        stack: 'Python, YOLOv8, React, Express.js, MongoDB, Groq API, HuggingFace, Netlify, Render',
        built_in: '',
      },
      how_it_works:
        'End-to-end architecture: frontend → API → AI server → LLM pipeline. The detector is YOLOv8 trained with transfer learning; the API stores reports in MongoDB and hands detections to an LLM step that routes them.',
      results: [],
      key_insight:
        'How to train a real production computer-vision model — not a tutorial, a shipped model.\nHow transfer learning works at the epoch level — what the model is actually doing each pass.\nEnd-to-end AI application architecture: frontend → API → AI server → LLM pipeline.\nInfrastructure decision-making under real constraints (no credit card, no budget).',
      links: {},
    },
  },
  {
    title: 'RAV — Personal AI Research Agent',
    slug: 'rav-personal-ai-research-agent',
    tagline: 'A personalized research assistant for reasoning, analysis, and scientific exploration',
    phase: 'Phase 8 — LLM Architecture & Frontier',
    algorithm: 'LLM Agent with Tools',
    year: 2025,
    featured: true,
    showcase_tag: true,
    order: 1,
    status: 'complete',
    difficulty: 'Advanced',
    duration: '8 weeks',
    role: 'Solo Developer',
    key_result: 'Fine-tuned Mistral-7B with QLoRA, deployed via Telegram',
    links: { github_url: '', demo_url: '', notebook_url: '' },
    stack: ['Python', 'Mistral-7B', 'QLoRA', 'Unsloth', 'RAG', 'Whisper', 'Telegram API', 'FAISS', 'LangChain'],
    dataset: 'Custom research paper corpus + personal knowledge base',
    tags: ['LLM', 'Fine-tuning', 'RAG', 'Voice AI', 'Agent'],
    employer_signal: 'Demonstrates end-to-end LLM engineering: fine-tuning, retrieval augmentation, voice processing, and production deployment.',
    story: {
      overview: {
        problem: 'General-purpose LLMs are impressive but generic. They don\'t know your specific research domain, can\'t reference papers you\'ve read, and forget everything between sessions.',
        solution: 'Fine-tuned Mistral-7B on personal writing + RAG pipeline over 500+ research papers + Whisper voice interface, deployed to Telegram.',
        best_result: '92% relevance on custom evaluation set (vs 67% for base Mistral)',
        dataset: 'Custom research paper corpus + personal knowledge base',
        stack: 'Python, Mistral-7B, QLoRA, Unsloth, RAG, Whisper, Telegram API, FAISS, LangChain',
        built_in: '8 weeks',
      },
      how_it_works: 'The system has four components: a QLoRA-fine-tuned Mistral-7B for reasoning, a FAISS vector store with 500+ research papers indexed via sentence-transformers, a Whisper-based voice interface for hands-free interaction, and a Telegram bot for deployment. The fine-tuning used Unsloth for 4-bit quantization, reducing VRAM requirements from 28GB to 8GB while maintaining 95% of full-precision quality.\n\nThe pipeline: User Input → Whisper STT → Intent Classification → RAG Retrieval (FAISS + BM25) → Context Assembly → Fine-tuned Mistral-7B → Response → Telegram API.',
      results: [
        { metric: 'Relevance Score', baseline: '67%', my_model: '92%' },
        { metric: 'RAG Retrieval Precision', baseline: '0.58', my_model: '0.81' },
        { metric: 'Voice-to-Response Latency', baseline: 'N/A', my_model: '2.3s' },
        { metric: 'Daily Active Queries', baseline: 'N/A', my_model: '15+' },
      ],
      key_insight: 'QLoRA quality depends more on data curation than training epochs — 200 carefully selected examples beat 2000 auto-generated ones. Hybrid retrieval (sparse + dense) isn\'t just "better" — it catches fundamentally different types of relevant documents. Deploying to Telegram taught me more about production ML than any course.',
      links: {},
    },
  },
  {
    title: 'MLVault — Ask 174 ML Papers from Your Editor',
    slug: 'mlvault',
    tagline: 'A research assistant that answers ML questions from 174 papers, citing the section, equation and figure, and runs as a tool inside Claude Code and Cursor.',
    phase: 'Agentic infrastructure',
    algorithm: 'Hybrid RAG: vector + BM25 search with reranking',
    year: 2026,
    featured: false,
    showcase_tag: true,
    order: 2,
    status: 'in-progress',
    difficulty: 'Advanced',
    duration: 'Ongoing',
    role: 'Solo',
    key_result: '174 papers · 12,433 indexed chunks · 1,508 figures captioned',
    links: { github_url: '', demo_url: '', notebook_url: '' },
    stack: ['Python', 'marker-pdf', 'Gemini (Vertex AI)', 'Pinecone', 'BM25', 'Supabase Storage', 'MCP', 'Groq'],
    dataset: '174 ML research papers: transformers, diffusion, RL, robotics, RAG and more',
    tags: ['RAG', 'MCP', 'Retrieval', 'Research tools'],
    employer_signal: '',
    story: {
      overview: { problem: '', solution: '', best_result: '', dataset: '', stack: '', built_in: '' },
      problem: `ML students and engineers collect hundreds of papers but have no good way to search across them while they build. Generic "chat with your PDFs" tools lose the equations and figures, which are exactly what you need in the middle of an implementation.`,
      approach: `MLVault turns a curated library of 174 ML papers into a knowledge base I can query from inside my editor. Ask "which positional encoding should I use?" and it answers from the papers themselves, citing the paper, section, page, equation and figure.`,
      how_it_works: `Each stage is a separate script that can resume where it stopped.\nParse: marker-pdf turns every PDF into markdown with the LaTeX intact, plus the figure images (run on a Colab T4 GPU).\nChunk: a section-aware splitter keeps text, equations, figures and tables as typed chunks with full metadata.\nCaption: Gemini vision describes all 1,508 figures, and the images are hosted on Supabase Storage.\nIndex: 12,433 chunks embedded with gemini-embedding-001 into Pinecone, next to a BM25 keyword index.\nRetrieve: vector and keyword search run in parallel; the results are merged and reranked down to the top 5.\nAnswer: a teaching-style prompt grounds the answer in those chunks (Gemini, with Groq as the fallback), and an MCP server exposes it as a tool in Claude Code and Cursor.`,
      results: [
        { metric: 'Papers parsed', baseline: '—', my_model: '174' },
        { metric: 'Chunks indexed', baseline: '—', my_model: '12,433' },
        { metric: 'Figures captioned', baseline: '—', my_model: '1,508 of 1,508' },
      ],
      key_insight: `Check an ML package's last release before building on it: the first PDF parser I chose (Nougat) was abandoned and broke against current transformers, so I switched to marker-pdf.\nDerive parsing rules from real output, not from how the PDF looks: equation labels shared a paragraph with their equation block.\nSpot-check output across several papers, not just the one you built against: a figure-caption step silently echoed captions for 173 of 174 papers until I diffed the real output.\nSplit expensive jobs into resumable stages, so a failure at figure 900 doesn't mean starting over.`,
      links: {},
      plan: {
        roadmap: [
          { step: 'Parse, chunk and caption all 174 papers', done_when: '1,508 of 1,508 figures captioned', done: true },
          { step: 'Embed and index', done_when: '12,433 chunks in Pinecone, plus a BM25 index', done: true },
          { step: 'Hybrid retrieval, answer synthesis and the MCP server', done_when: 'Answering inside Claude Code', done: true },
          { step: 'An evaluation set of 20 hand-labelled questions', done_when: 'Top-3 retrieval accuracy measured (target: 85%+)' },
          { step: 'Add the papers my research program needs', done_when: "Ilya Sutskever's list and every project's papers indexed" },
        ],
      },
      updates: [],
    },
  },
  {
    title: 'SafeMADS — AI Medical Companion',
    slug: 'safemads-ai-medical-companion',
    tagline: 'Drug-interaction analysis and medical knowledge retrieval — Hackathon Runner-up',
    phase: 'Phase 6 — NLP & Transformers',
    algorithm: 'RAG System',
    year: 2025,
    featured: false,
    showcase_tag: true,
    order: 4,
    status: 'complete',
    difficulty: 'Advanced',
    duration: '48 hours (Hackathon)',
    role: 'Team Lead',
    key_result: 'Runner-up at Parul University Hackathon',
    links: { github_url: 'https://github.com/Dhrumin10', demo_url: '', notebook_url: '' },
    stack: ['Python', 'RAG', 'Transformers', 'Flask', 'React', 'DrugBank API', 'FAISS'],
    dataset: 'DrugBank interaction database + medical literature',
    tags: ['Healthcare', 'RAG', 'Hackathon', 'Drug Safety'],
    employer_signal: 'Healthcare AI with real drug databases. Runner-up demonstrates speed and quality under pressure.',
    story: {
      overview: {
        problem: 'Drug interactions kill thousands annually. Patients often see multiple doctors who don\'t communicate, leading to dangerous combinations.',
        solution: 'RAG pipeline over DrugBank interaction database. Users describe medications in natural language, system identifies drugs, checks pairwise interactions, explains risks in plain English.',
        best_result: '94% accuracy on dangerous interaction detection, Runner-up at hackathon',
        dataset: 'DrugBank interaction database + medical literature',
        stack: 'Python, RAG, Transformers, Flask, React, DrugBank API, FAISS',
        built_in: '48 hours (Hackathon)',
      },
      how_it_works: 'Flask backend with React frontend. The core is a FAISS-indexed DrugBank database with 13,000+ known drug interactions. User queries go through NER to extract drug names, fuzzy matching to handle misspellings, then pairwise interaction lookup with severity classification.\n\nDrug name disambiguation was the hardest part — "Aspirin" vs "aspirin 325mg" vs "acetylsalicylic acid" vs "Bayer" are all the same drug. Built a synonym mapper using DrugBank\'s vocabulary.',
      results: [
        { metric: 'Interaction Detection Accuracy', baseline: '~70%', my_model: '94%' },
        { metric: 'Query-to-Answer Time', baseline: '~5s', my_model: '1.8s' },
        { metric: 'Hackathon Result', baseline: 'N/A', my_model: 'Runner-up (40+ teams)' },
      ],
      key_insight: 'Medical AI has zero tolerance for false negatives — missing a dangerous interaction could kill someone. Hackathons teach you to scope ruthlessly — we cut 5 planned features to nail the core interaction checker.',
      links: {
        github: 'https://github.com/Dhrumin10',
      },
    },
  },
  {
    title: 'Voice-Enabled Email Assistant',
    slug: 'voice-email-assistant',
    tagline: 'Voice-enabled assistant for automated emails, reminders, and scheduling',
    phase: 'Phase 8 — LLM Architecture & Frontier',
    algorithm: 'LLM Agent with Tools',
    year: 2025,
    featured: false,
    showcase_tag: true,
    order: 5,
    status: 'in-progress',
    difficulty: 'Advanced',
    duration: '5 weeks',
    role: 'Solo Developer',
    key_result: 'End-to-end voice → email pipeline',
    links: { github_url: '', demo_url: '', notebook_url: '' },
    stack: ['Python', 'Whisper', 'FastAPI', 'RAG', 'MongoDB', 'Gmail API', 'Celery'],
    dataset: 'Personal email corpus (anonymized)',
    tags: ['Voice AI', 'Email', 'Agent', 'Automation'],
    employer_signal: 'Multimodal AI agent handling voice, text, and email actions — complex multi-step workflows.',
    story: {
      overview: {
        problem: 'Email is the most universal communication tool, yet composing emails is tedious. Voice assistants can\'t draft contextually appropriate professional emails.',
        solution: 'Pipeline: Whisper for STT → Intent classification → Context retrieval via RAG → LLM draft generation → User confirmation → Gmail API execution.',
        best_result: 'Average compose time reduced from 3 minutes to 15 seconds for routine emails',
        dataset: 'Personal email corpus (anonymized)',
        stack: 'Python, Whisper, FastAPI, RAG, MongoDB, Gmail API, Celery',
        built_in: '5 weeks',
      },
      how_it_works: 'FastAPI server orchestrates the pipeline. Whisper handles STT with 95% accuracy on conversational commands. MongoDB stores email context and user preferences. Celery manages async tasks like scheduled sends. The LLM generates drafts using few-shot examples from the user\'s previous emails to match their writing style.\n\nTemporal reasoning was the hardest part — "Send this next Tuesday" vs "remind me about this next Tuesday" vs "follow up next Tuesday" are three different actions triggered by similar language.',
      results: [
        { metric: 'Speech-to-Intent Accuracy', baseline: 'N/A', my_model: '91%' },
        { metric: 'Draft Quality Score', baseline: 'N/A', my_model: '4.2/5' },
        { metric: 'Compose Time (routine email)', baseline: '3 minutes', my_model: '15 seconds' },
      ],
      key_insight: 'Voice interfaces need much more error handling than text — background noise, accents, and mid-sentence corrections are the norm. Email tone detection is harder than sentiment analysis — "Can you look into this?" can be casual or passive-aggressive depending on context.',
      links: {},
    },
  },
  ...researchProjects,
];

// ─── HELPERS ────────────────────────────────────────────────────

export const getFeaturedProjects = (count = 3): Project[] =>
  projectsData.filter(p => p.featured).sort((a, b) => a.order - b.order).slice(0, count);

export const getShowcaseProjects = (): Project[] =>
  projectsData.filter(p => p.showcase_tag).sort((a, b) => a.order - b.order);

export const getProjectBySlug = (slug: string): Project | undefined =>
  projectsData.find(p => p.slug === slug);

export const getAllProjects = (): Project[] =>
  projectsData.sort((a, b) => a.order - b.order);

export const searchProjects = (query: string): Project[] => {
  const q = query.toLowerCase();
  return projectsData.filter(p =>
    p.title.toLowerCase().includes(q) ||
    p.tagline.toLowerCase().includes(q) ||
    p.algorithm.toLowerCase().includes(q) ||
    p.tags.some(t => t.toLowerCase().includes(q)) ||
    p.stack.some(t => t.toLowerCase().includes(q))
  );
};

export const getAllCategories = (): string[] =>
  [...new Set(projectsData.map(p => p.phase))];

export const getAllDifficulties = (): string[] =>
  [...new Set(projectsData.map(p => p.difficulty))];

export const filterProjects = (
  projects: Project[],
  filters: { category?: string; difficulty?: string }
): Project[] =>
  projects.filter(p => {
    if (filters.category && filters.category !== 'all' && p.phase !== filters.category) return false;
    if (filters.difficulty && filters.difficulty !== 'all' && p.difficulty !== filters.difficulty) return false;
    return true;
  });
