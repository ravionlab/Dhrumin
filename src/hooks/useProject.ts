// ════════════════════════════════════════════════════════════════
// useProject — Fetches a single project by slug from Notion
// Falls back to hardcoded data on error.
// ════════════════════════════════════════════════════════════════

import { useState, useEffect } from 'react';
import { getProjectBySlug as getStaticBySlug, type Project } from '@/data/projectsData';
import type { NotionProject } from '@/hooks/useProjects';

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
    // Story has the same shape now — pass directly
    story: p.story,
  };
}

export function useProject(slug: string) {
  const [project, setProject] = useState<NotionProject | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!slug) {
        setLoading(false);
        return;
      }

      // Always fetches live — no cache for single project detail
      // (dev & prod both get fresh Notion data on every page load)
      try {
        const res = await fetch(`/.netlify/functions/getProject?slug=${encodeURIComponent(slug)}`);
        if (res.ok) {
          const data: NotionProject = await res.json();
          if (!cancelled) {
            setProject(data);
            setLoading(false);
            return;
          }
        }
      } catch (err: any) {
        console.warn('Notion single-project fetch failed, using fallback:', err.message);
      }

      // 2. Fallback to static data
      if (!cancelled) {
        const staticProject = getStaticBySlug(slug);
        if (staticProject) {
          setProject(legacyToNotion(staticProject));
          setError('Using offline data');
        } else {
          setProject(null);
          setError('Project not found');
        }
        setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [slug]);

  return { project, loading, error };
}
