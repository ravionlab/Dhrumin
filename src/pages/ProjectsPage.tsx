import { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import {
  Search, ArrowUpRight, ArrowLeft, X, Home, ChevronRight, Zap,
  Clock, Filter, BookOpen,
} from 'lucide-react';

import { DIFFICULTY_CONFIG } from '@/data/projectsData';
import { useProjects, type NotionProject } from '@/hooks/useProjects';
import PremiumGrid from '@/components/InteractiveGrid';
import Navigation from '@/components/Navigation';

const NOTION_DIFF: Record<string, { color: string; bg: string; border: string }> = { ...DIFFICULTY_CONFIG };

// ════════════════════════════════════════════════════════════════
// ProjectRow — NYT Magazine Archive editorial row
// Alternating: odd = thumbnail left + text right, even = reversed
// ════════════════════════════════════════════════════════════════
const ProjectRow = ({ project, index }: { project: NotionProject; index: number }) => {
  const navigate = useNavigate();
  const diff = NOTION_DIFF[project.difficulty] || NOTION_DIFF['Intermediate'];
  const isOdd = index % 2 === 0; // first row starts with thumbnail left

  const thumbnailBlock = (
    <div className="w-full md:w-[220px] lg:w-[260px] flex-shrink-0">
      <div
        className="relative rounded-2xl md:rounded-[2rem] overflow-hidden border border-black/[0.06] dark:border-white/[0.06] bg-black/[0.02] dark:bg-white/[0.02] aspect-[4/3] group-hover:border-primary/30 group-hover:shadow-2xl transition-all duration-500"
      >
        {project.thumbnail_url ? (
          <img
            src={project.thumbnail_url}
            alt={project.title}
            className="w-full h-full object-cover opacity-70 group-hover:opacity-90 group-hover:scale-105 transition-all duration-700"
          />
        ) : (
          /* Gradient placeholder with stacked tech icons */
          <div className="w-full h-full bg-gradient-to-br from-primary/10 via-accent/5 to-transparent flex items-center justify-center">
            <div className="flex flex-wrap gap-1.5 px-4 justify-center">
              {project.stack.slice(0, 4).map((tech, i) => (
                <span key={i} className="text-[9px] font-mono px-2 py-1 rounded bg-black/[0.05] dark:bg-white/[0.05] text-black/30 dark:text-white/30 border border-black/[0.04] dark:border-white/[0.04]">
                  {tech}
                </span>
              ))}
            </div>
          </div>
        )}
        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/0 dark:bg-white/0 group-hover:bg-black/[0.03] dark:group-hover:bg-white/[0.03] transition-colors duration-500" />
      </div>
    </div>
  );

  const textBlock = (
    <div className="flex-1 min-w-0 space-y-3">
      {/* Category + Date row */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-[11px] font-mono text-black/25 dark:text-white/25 tracking-wider">
          {project.year > 0 ? project.year : ''}
        </span>
        <span className="text-black/10 dark:text-white/10">|</span>
        {project.tags.slice(0, 3).map((tag, i) => (
          <span key={i} className="text-[11px] text-black/30 dark:text-white/30 font-medium">
            {tag}
          </span>
        ))}
      </div>

      {/* Title — large serif-style */}
      <h3 className="text-xl md:text-2xl lg:text-[1.7rem] font-bold text-black dark:text-white leading-tight tracking-tight group-hover:text-primary transition-colors duration-300 font-serif">
        {project.title}
      </h3>

      {/* Tagline */}
      <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2 max-w-lg">
        {project.tagline}
      </p>

      {/* Key result + Read link */}
      <div className="flex items-center gap-4 pt-1">
        {project.key_result && (
          <div className="flex items-center gap-1.5 text-[11px] text-primary/70">
            <Zap size={11} className="text-primary" />
            <span className="font-medium">{project.key_result}</span>
          </div>
        )}
        <span className="text-[12px] font-medium text-primary/60 group-hover:text-primary transition-colors flex items-center gap-1">
          Read Case Study <ArrowUpRight size={11} />
        </span>
      </div>
    </div>
  );

  // Difficulty badge on the far right
  const diffBadge = (
    <div className="hidden lg:flex flex-col items-end gap-2 flex-shrink-0">
      <span className={`text-[11px] font-semibold ${diff.color}`}>
        {project.difficulty}
      </span>
      {project.duration && (
        <span className="text-[11px] text-black/20 dark:text-white/20 flex items-center gap-1">
          <Clock size={10} /> {project.duration}
        </span>
      )}
    </div>
  );

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.55, delay: index * 0.06, ease: [0.21, 0.47, 0.32, 0.98] }}
      onClick={() => navigate(`/projects/${project.slug}`)}
      className="group cursor-pointer block"
    >
      <div className="flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-8 py-8 md:py-10 border-b border-black/[0.05] dark:border-white/[0.05] hover:bg-black/[0.015] dark:hover:bg-white/[0.015] hover:border-transparent transition-all duration-500 px-4 md:px-6 md:-mx-6 rounded-[2rem] hover:shadow-2xl hover:shadow-black/5 dark:hover:shadow-white/5">
        {isOdd ? (
          <>
            {thumbnailBlock}
            {textBlock}
            {diffBadge}
          </>
        ) : (
          <>
            {textBlock}
            {thumbnailBlock}
            {diffBadge}
          </>
        )}
      </div>
    </motion.article>
  );
};

// ─── Skeleton ─────────────────────────────────────────────────────
const ProjectSkeleton = () => (
  <div className="flex flex-col md:flex-row items-center md:items-start gap-8 py-8 border-b border-black/[0.04] dark:border-white/[0.04] animate-pulse px-4">
    <div className="w-[260px] aspect-[4/3] bg-black/[0.02] dark:bg-white/[0.02] border border-black/[0.04] dark:border-white/[0.04] rounded-[2rem] flex-shrink-0" />
    <div className="flex-1 space-y-4 w-full">
      <div className="h-3 w-40 bg-black/[0.04] dark:bg-white/[0.04] rounded-full" />
      <div className="h-6 w-3/4 bg-black/[0.05] dark:bg-white/[0.05] rounded-full" />
      <div className="h-3 w-2/3 bg-black/[0.03] dark:bg-white/[0.03] rounded-full" />
      <div className="h-3 w-1/3 bg-black/[0.04] dark:bg-white/[0.04] rounded-full" />
    </div>
  </div>
);

// ════════════════════════════════════════════════════════════════
// MAIN PAGE
// ════════════════════════════════════════════════════════════════
const ProjectsPage = () => {
  const { projects, loading } = useProjects();
  const [search, setSearch] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Derive categories from project tags
  const categories = useMemo(() => {
    const cats = new Set<string>();
    projects.forEach(p => p.tags.forEach(t => cats.add(t)));
    return Array.from(cats).sort();
  }, [projects]);

  // Derive difficulties
  const difficulties = useMemo(() => {
    const diffs = new Set<string>();
    projects.forEach(p => diffs.add(p.difficulty));
    return Array.from(diffs);
  }, [projects]);

  const clearFilters = () => { setSearch(''); setSelectedDifficulty(null); setSelectedCategory(null); };

  const filtered = useMemo(() => {
    let list = [...projects].sort((a, b) => a.order - b.order);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.stack.some(s => s.toLowerCase().includes(q)) ||
        p.tags.some(t => t.toLowerCase().includes(q)) ||
        p.algorithm.toLowerCase().includes(q)
      );
    }
    if (selectedDifficulty) {
      list = list.filter(p => p.difficulty === selectedDifficulty);
    }
    if (selectedCategory) {
      list = list.filter(p => p.tags.includes(selectedCategory));
    }
    return list;
  }, [projects, search, selectedDifficulty, selectedCategory]);

  const hasFilters = search.trim() || selectedDifficulty || selectedCategory;

  return (
    <div className="relative min-h-screen bg-transparent dark:bg-gradient-to-br dark:from-background dark:via-[hsl(240_12%_5%)] dark:to-[hsl(240_15%_8%)] text-foreground selection:bg-black/20 dark:selection:bg-cyan-500/20 selection:text-black dark:selection:text-white">
      <Navigation activeSection="projects" />

      {/* Atmospheric Glow Orbs (Global Lighting Sync) */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[1000px] bg-primary/10 rounded-full blur-[150px] pointer-events-none animate-pulse" style={{ zIndex: 0 }} />
      <div className="fixed top-1/3 right-0 w-[600px] h-[600px] bg-accent/5 rounded-full blur-[120px] pointer-events-none" style={{ zIndex: 0 }} />

      <PremiumGrid className="opacity-40" />

      {/* Atmospheric glow */}
      <div className="fixed top-0 right-1/4 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[200px] pointer-events-none" style={{ zIndex: 1 }} />

      <div className="relative" style={{ zIndex: 2 }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-12 pt-28 pb-32">

          {/* ── Breadcrumb ── */}
          <motion.nav
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-1.5 text-[11.5px] text-black/25 dark:text-white/25 mb-12"
          >
            <Link to="/" className="hover:text-black/60 dark:hover:text-white/60 transition-colors flex items-center gap-1">
              <Home size={11} /> Home
            </Link>
            <ChevronRight size={10} className="opacity-40" />
            <span className="text-black/55 dark:text-white/55">Projects</span>
          </motion.nav>

          {/* ── Two-column layout: sidebar + main ── */}
          <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">

            {/* ═══ LEFT SIDEBAR ═══ */}
            <aside className="w-full lg:w-56 xl:w-64 flex-shrink-0">
              <div className="lg:sticky lg:top-28 space-y-8">

                {/* Section title */}
                <div>
                  <motion.h1
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7 }}
                    className="text-4xl lg:text-5xl font-black tracking-tight leading-none"
                  >
                    Projects<br />
                    <span className="text-primary">Archive</span>
                  </motion.h1>
                  <motion.p
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="text-sm text-black/30 dark:text-white/30 mt-4 leading-relaxed"
                  >
                    Each project tells a story — from the problem through the struggle to the result.
                  </motion.p>
                </div>

                {/* Search */}
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-black/20 dark:text-white/20" />
                  <input
                    ref={inputRef}
                    type="text"
                    placeholder="Search..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full bg-black/[0.03] dark:bg-white/[0.03] border border-black/[0.07] dark:border-white/[0.07] rounded-2xl pl-10 pr-4 py-3 text-sm text-black/70 dark:text-white/70 placeholder:text-black/40 dark:text-white/30 focus:outline-none focus:border-primary/40 focus:bg-white/[0.05] transition-all"
                  />
                  {search && (
                    <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-black/30 dark:text-white/30 hover:text-black/60 dark:hover:text-white/60">
                      <X size={13} />
                    </button>
                  )}
                </div>

                {/* Filter: Category */}
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-black/20 dark:text-white/20 mb-3 flex items-center gap-1.5">
                    <Filter size={9} /> Filter By
                  </p>
                  <div className="space-y-1">
                    <button
                      onClick={() => setSelectedCategory(null)}
                      className={`block text-[12.5px] py-1.5 px-2 rounded-md w-full text-left transition-all ${
                        !selectedCategory
                          ? 'text-primary font-semibold bg-primary/5'
                          : 'text-black/35 dark:text-white/35 hover:text-black/60 dark:hover:text-white/60 hover:bg-black/[0.02] dark:hover:bg-white/[0.02]'
                      }`}
                    >
                      All Projects
                    </button>
                    {categories.map(cat => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
                        className={`block text-[12.5px] py-1.5 px-2 rounded-md w-full text-left transition-all ${
                          selectedCategory === cat
                            ? 'text-primary font-semibold bg-primary/5'
                            : 'text-black/35 dark:text-white/35 hover:text-black/60 dark:hover:text-white/60 hover:bg-black/[0.02] dark:hover:bg-white/[0.02]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Filter: Difficulty */}
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-black/20 dark:text-white/20 mb-3">
                    Difficulty
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {difficulties.map(d => {
                      const dc = NOTION_DIFF[d] || NOTION_DIFF['Intermediate'];
                      return (
                        <button
                          key={d}
                          onClick={() => setSelectedDifficulty(selectedDifficulty === d ? null : d)}
                          className={`text-[11px] font-medium px-3 py-1.5 rounded-full border transition-all ${
                            selectedDifficulty === d
                              ? `${dc.color} ${dc.border} bg-black/[0.05] dark:bg-white/[0.05]`
                              : 'text-black/30 dark:text-white/30 border-black/[0.06] dark:border-white/[0.06] hover:border-black/[0.12] dark:hover:border-white/[0.12] hover:text-black/50 dark:hover:text-white/50'
                          }`}
                        >
                          {d}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Clear filters */}
                <AnimatePresence>
                  {hasFilters && (
                    <motion.button
                      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
                      onClick={clearFilters}
                      className="text-[11px] text-black/30 dark:text-white/30 hover:text-black/60 dark:hover:text-white/60 flex items-center gap-1.5 transition-colors"
                    >
                      <X size={11} /> Clear all filters
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            </aside>

            {/* ═══ MAIN CONTENT ═══ */}
            <main className="flex-1 min-w-0">
              {/* Result count */}
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="flex items-center justify-between mb-8 pb-4 border-b border-black/[0.06] dark:border-white/[0.06]"
              >
                <span className="text-[12px] font-mono text-black/25 dark:text-white/25 tracking-wider">
                  {filtered.length} project{filtered.length !== 1 ? 's' : ''}
                </span>
                <div className="flex items-center gap-1.5 text-[11px] text-black/15 dark:text-white/15">
                  <BookOpen size={11} />
                  <span>Sorted by project order</span>
                </div>
              </motion.div>

              {/* Project rows */}
              {loading ? (
                <div className="space-y-0">
                  {[...Array(4)].map((_, i) => <ProjectSkeleton key={i} />)}
                </div>
              ) : filtered.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-24 space-y-4"
                >
                  <p className="text-lg text-muted-foreground">No projects found</p>
                  <p className="text-sm text-black/20 dark:text-white/20">Try adjusting your search or filters</p>
                  <button onClick={clearFilters} className="text-sm text-primary hover:text-primary/80 transition-colors">
                    Clear filters
                  </button>
                </motion.div>
              ) : (
                <div>
                  {filtered.map((project, index) => (
                    <ProjectRow key={project.slug} project={project} index={index} />
                  ))}
                </div>
              )}

              {/* Footer */}
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="mt-16 pt-8 border-t border-black/[0.05] dark:border-white/[0.05]"
              >
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 text-sm text-black/30 dark:text-white/30 hover:text-black/60 dark:hover:text-white/60 transition-colors"
                >
                  <ArrowLeft size={14} /> Back to Home
                </Link>
              </motion.div>
            </main>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectsPage;
