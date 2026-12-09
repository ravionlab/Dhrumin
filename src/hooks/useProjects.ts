// ════════════════════════════════════════════════════════════════
// useProjects — Fetches project list from Notion via serverless function
// Falls back to hardcoded data on error. Caches in localStorage.
// ════════════════════════════════════════════════════════════════

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  projectsData,
  type Project,
  type ProjectStory,
  type ProjectStoryOverview,
  type ProjectResultRow,
  type ProjectStoryLinks,
  type ProjectPlan,
  type BuildUpdate,
} from '@/data/projectsData';
import type { ContentBlock } from '@/types/blocks';

// ─── Notion Project Types (matching serverless function output) ──

export interface NotionProjectStory {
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
  // Plan + build log (local data only; Notion has no fields for these)
  plan?: ProjectPlan;
  updates?: BuildUpdate[];
}

export interface NotionProject {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  phase: string;
  algorithm: string;
  status: 'Complete' | 'In Progress' | 'Planned' | 'Private' | 'Archived';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  featured: boolean;
  published: boolean;
  order: number;
  year: number;
  role: string;
  duration: string;
  key_result: string;
  dataset: string;
  employer_signal: string;
  stack: string[];
  tags: string[];
  github_url?: string;
  demo_url?: string;
  thumbnail_url?: string;
  has_video: boolean;
  has_live_demo: boolean;
  story: NotionProjectStory;
}

// ─── Cache helpers ──────────────────────────────────────────────

const CACHE_KEY = 'portfolio_projects_cache';
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

interface CachedData {
  projects: NotionProject[];
  timestamp: number;
}

function getCachedProjects(): NotionProject[] | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const data: CachedData = JSON.parse(raw);
    if (Date.now() - data.timestamp > CACHE_TTL_MS) {
      localStorage.removeItem(CACHE_KEY);
      return null;
    }
    return data.projects;
  } catch {
    return null;
  }
}

function setCachedProjects(projects: NotionProject[]): void {
  try {
    const data: CachedData = { projects, timestamp: Date.now() };
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // silently ignore
  }
}

// ─── Legacy adapter: convert hardcoded Project → NotionProject ──

function legacyToNotion(p: Project): NotionProject {
  return {
    id: p.slug,
    slug: p.slug,
    title: p.title,
    tagline: p.tagline,
    phase: p.phase,
    algorithm: p.algorithm,
    status: p.status === 'complete' ? 'Complete'
      : p.status === 'in-progress' ? 'In Progress'
      : p.status === 'planned' ? 'Planned'
      : p.status === 'private' ? 'Private'
      : 'Archived',
    difficulty: p.difficulty,
    featured: p.featured,
    published: true,
    order: p.order,
    year: p.year,
    role: p.role,
    duration: p.duration,
    key_result: p.key_result,
    dataset: p.dataset,
    employer_signal: p.employer_signal,
    stack: p.stack,
    tags: p.tags,
    github_url: p.links.github_url || undefined,
    demo_url: p.links.demo_url || undefined,
    thumbnail_url: undefined,
    has_video: false,
    has_live_demo: false,
    // Story now has the SAME shape in both interfaces
    story: p.story,
  };
}

// ─── The Hook ───────────────────────────────────────────────────

export function useProjects() {
  const [projects, setProjects] = useState<NotionProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFromNotion, setIsFromNotion] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      // Skip cache entirely in development for always-fresh data
      const isDev = window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1';

      // 1. Check localStorage cache (production only)
      if (!isDev) {
        const cached = getCachedProjects();
        if (cached) {
          setProjects(cached);
          setLoading(false);
          setIsFromNotion(true);
          return;
        }
      }

      // 2. Try fetching from Netlify function
      try {
        const res = await fetch('/.netlify/functions/getProjects');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: NotionProject[] = await res.json();

        if (!cancelled && data.length > 0) {
          // Notion wins on shared slugs; local-only projects (e.g. the
          // ongoing VLA build) are appended until the CMS holds everything.
          const notionSlugs = new Set(data.map(p => p.slug));
          const merged = [
            ...data,
            ...projectsData.filter(p => !notionSlugs.has(p.slug)).map(legacyToNotion),
          ];
          setProjects(merged);
          setIsFromNotion(true);
          setCachedProjects(merged);
          setLoading(false);
          return;
        }
      } catch {
        // Notion unreachable (offline, or local dev without Netlify functions) — use fallback data below.
      }

      // 3. Fallback to hardcoded data
      if (!cancelled) {
        setProjects(projectsData.map(legacyToNotion));
        setIsFromNotion(false);
        setError('Using offline data');
        setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  const featuredProjects = useMemo(
    () => projects.filter(p => p.featured).sort((a, b) => a.order - b.order),
    [projects]
  );

  const getProjectBySlug = useCallback(
    (slug: string) => projects.find(p => p.slug === slug),
    [projects]
  );

  return {
    projects,
    featuredProjects,
    getProjectBySlug,
    loading,
    error,
    isFromNotion,
  };
}
