// ════════════════════════════════════════════════════════════════
// useProject — one project by slug.
// Renders instantly from what's already known (the cached project
// list from the homepage, else the local fallback data), then
// refreshes from Notion in the background. Rendering synchronously
// is what lets a project card morph straight into its page.
// ════════════════════════════════════════════════════════════════

import { useState, useEffect } from 'react';
import { getProjectBySlug as getStaticBySlug, type Project } from '@/data/projectsData';
import type { NotionProject } from '@/hooks/useProjects';

const CACHE_KEY = 'portfolio_projects_cache';

/** Convert hardcoded Project → NotionProject shape */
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
    story: p.story,
  };
}

function knownProject(slug: string): NotionProject | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) {
      const hit = (JSON.parse(raw).projects as NotionProject[]).find((p) => p.slug === slug);
      if (hit) return hit;
    }
  } catch {
    /* cache missing or unreadable — fall through */
  }
  const local = getStaticBySlug(slug);
  return local ? legacyToNotion(local) : null;
}

export function useProject(slug: string) {
  const [project, setProject] = useState<NotionProject | null>(() => knownProject(slug));
  const [loading, setLoading] = useState(() => !knownProject(slug));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const known = knownProject(slug);
    setProject(known);
    setLoading(!known);

    async function refresh() {
      if (!slug) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`/.netlify/functions/getProject?slug=${encodeURIComponent(slug)}`);
        if (res.ok) {
          const data: NotionProject = await res.json();
          if (!cancelled) {
            setProject(data);
            setError(null);
          }
        } else if (!cancelled && !known) {
          setError('Project not found');
        }
      } catch {
        if (!cancelled && !known) setError('Project not found');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    refresh();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  return { project, loading, error };
}
