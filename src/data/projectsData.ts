// ========================================================
// Project Data — matches Notion CMS structure
// ========================================================

import type { ContentBlock } from '@/types/blocks';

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
  status: 'complete' | 'in-progress' | 'private' | 'archived';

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
  private:       { label: 'Private',     color: 'text-purple-400' },
  archived:      { label: 'Archived',    color: 'text-muted-foreground' },
};

// ─── PROJECT DATA (fallback when Notion is unreachable) ─

export const projectsData: Project[] = [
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
    title: 'Privacy Protection Chatbot',
    slug: 'privacy-protection-chatbot',
    tagline: 'Detects and masks sensitive user information across conversations',
    phase: 'Phase 6 — NLP & Transformers',
    algorithm: 'BERT / Encoder Models',
    year: 2025,
    featured: true,
    showcase_tag: true,
    order: 2,
    status: 'complete',
    difficulty: 'Intermediate',
    duration: '3 weeks',
    role: 'Solo Developer',
    key_result: '96% PII detection accuracy, <50ms latency',
    links: { github_url: '', demo_url: '', notebook_url: '' },
    stack: ['Python', 'NLP', 'Transformers', 'Regex', 'FastAPI', 'spaCy', 'Presidio'],
    dataset: 'Synthetic PII dataset + real-world anonymized conversations',
    tags: ['NLP', 'Privacy', 'NER', 'Security'],
    employer_signal: 'Privacy engineering is critical in enterprise AI. Building PII detection shows production-readiness and security awareness.',
    story: {
      overview: {
        problem: 'Standard regex-based PII detection is fragile — too many false positives or real PII leaking through. Enterprise chatbots need context-aware detection.',
        solution: 'Three-layer detection: fast regex for obvious patterns, transformer-based NER for context-dependent entities, and confidence calibration combining both signals.',
        best_result: '96% precision on PII detection across 6 entity types, 2.1% false positive rate',
        dataset: 'Synthetic PII dataset + real-world anonymized conversations',
        stack: 'Python, NLP, Transformers, Regex, FastAPI, spaCy, Presidio',
        built_in: '3 weeks',
      },
      how_it_works: 'Built on top of Microsoft Presidio for the base detection engine, extended with custom spaCy NER models trained on domain-specific data. The FastAPI server processes messages in a streaming fashion — PII is detected and masked before the message reaches the LLM backend, ensuring no sensitive data enters the model\'s context window.\n\nHandling multilingual PII detection was the hardest part. Indian phone numbers, Aadhaar card formats, and Hindi names mixed with English text created a combinatorial explosion of edge cases — solved with a language-detection pre-filter routing to language-specific pipelines.',
      results: [
        { metric: 'PII Detection Precision', baseline: '~80% (regex only)', my_model: '96%' },
        { metric: 'False Positive Rate', baseline: '12%', my_model: '2.1%' },
        { metric: 'Latency (P99)', baseline: '~200ms', my_model: '<50ms' },
        { metric: 'PII Leaks in 10K tests', baseline: '~50', my_model: '0' },
      ],
      key_insight: 'The precision-recall tradeoff in PII detection is asymmetric — a false negative (leaked PII) is 100x worse than a false positive (over-masked text). Always bias toward recall. Regex and ML aren\'t competitors — regex handles the easy 80%, ML handles the hard 20%.',
      links: {},
    },
  },
  {
    title: 'ScholarView — Research Analysis Tool',
    slug: 'scholarview-research-analysis-tool',
    tagline: 'Scrapes and visualizes AI/ML research trends with interactive charts',
    phase: 'Phase 6 — NLP & Transformers',
    algorithm: 'RAG System',
    year: 2025,
    featured: true,
    showcase_tag: true,
    order: 3,
    status: 'in-progress',
    difficulty: 'Intermediate',
    duration: '4 weeks',
    role: 'Solo Developer',
    key_result: '10K+ papers indexed from 3 platforms',
    links: { github_url: '', demo_url: '', notebook_url: '' },
    stack: ['Python', 'BeautifulSoup', 'Scrapy', 'Transformers', 'Plotly', 'React', 'D3.js'],
    dataset: 'arXiv, Semantic Scholar, Google Scholar paper metadata',
    tags: ['NLP', 'Data Viz', 'Web Scraping', 'Research'],
    employer_signal: 'Shows ability to build research tools — data pipelines, NLP extraction, and interactive visualization.',
    story: {
      overview: {
        problem: 'AI/ML researchers face information overload — 500+ papers hit arXiv every week. No single dashboard shows what\'s hot, declining, or emerging.',
        solution: 'A pipeline that scrapes, clusters via NLP topic models, and visualizes temporal research trends as interactive charts.',
        best_result: '10,000+ papers indexed, 47 research clusters with 89% coherence',
        dataset: 'arXiv, Semantic Scholar, Google Scholar paper metadata',
        stack: 'Python, BeautifulSoup, Scrapy, Transformers, Plotly, React, D3.js',
        built_in: '4 weeks',
      },
      how_it_works: 'Three-stage pipeline: (1) Scrapy spiders collect metadata from arXiv, Semantic Scholar, and Google Scholar. (2) A transformer-based topic model extracts research themes from titles and abstracts. (3) A React + Plotly frontend renders interactive time-series charts, citation networks, and topic heatmaps.\n\nGoogle Scholar\'s anti-scraping measures were aggressive — after getting IP-banned three times, implemented rotating proxies, request throttling, and a respectful crawling schedule.',
      results: [
        { metric: 'Papers Indexed', baseline: 'N/A', my_model: '10,000+' },
        { metric: 'Topic Coherence Score', baseline: 'N/A', my_model: '89%' },
        { metric: 'Dashboard Load Time', baseline: 'N/A', my_model: '<2s' },
        { metric: 'Research Clusters', baseline: 'N/A', my_model: '47' },
      ],
      key_insight: 'Web scraping at scale is an engineering problem, not a coding problem — rate limiting, error handling, and data deduplication matter more than the scraping logic itself. TF-IDF still beats transformers for topic extraction when your corpus is large and diverse.',
      links: {},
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
    title: 'MailMind — AI Email Assistant',
    slug: 'mailmind-ai-email-assistant',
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
