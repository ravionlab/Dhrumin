import { motion, useInView } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Zap, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { DIFFICULTY_CONFIG, STATUS_CONFIG } from '@/data/projectsData';
import { useProjects, type NotionProject } from '@/hooks/useProjects';

// ── Phase-based gradient presets ──
const PHASE_GRADIENTS: Record<string, string> = {
  'Phase 1': 'from-black/10 dark:from-blue-600/30 via-black/15 dark:via-cyan-500/15 to-transparent',
  'Phase 2': 'from-black/10 dark:from-purple-500/20 via-black/5 dark:via-pink-500/10 to-transparent',
  'Phase 3': 'from-black/30 dark:from-cyan-600/30 via-black/10 dark:via-teal-500/15 to-transparent',
  'Phase 4': 'from-black/10 dark:from-amber-500/20 via-black/5 dark:via-orange-500/10 to-transparent',
  'Phase 5': 'from-orange-600/30 via-amber-500/15 to-transparent',
  'Phase 6': 'from-rose-600/30 via-pink-500/15 to-transparent',
  'Phase 7': 'from-indigo-600/30 via-blue-500/15 to-transparent',
  'Phase 8': 'from-fuchsia-600/30 via-purple-500/15 to-transparent',
};

const PHASE_ACCENTS: Record<string, string> = {
  'Phase 1': 'border-blue-500/30 shadow-blue-500/10',
  'Phase 2': 'border-violet-500/30 shadow-violet-500/10',
  'Phase 3': 'border-black/30 dark:border-cyan-500/30 shadow-black/10 dark:shadow-cyan-500/10',
  'Phase 4': 'border-emerald-500/30 shadow-emerald-500/10',
  'Phase 5': 'border-orange-500/30 shadow-orange-500/10',
  'Phase 6': 'border-rose-500/30 shadow-rose-500/10',
  'Phase 7': 'border-indigo-500/30 shadow-indigo-500/10',
  'Phase 8': 'border-fuchsia-500/30 shadow-fuchsia-500/10',
};

const NOTION_STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  ...STATUS_CONFIG,
  'Complete': { label: 'Complete', color: 'text-emerald-400' },
  'In Progress': { label: 'In Progress', color: 'text-amber-400' },
  'Private': { label: 'Private', color: 'text-purple-400' },
  'Archived': { label: 'Archived', color: 'text-muted-foreground' },
};

// ══════════════════════════════════════════════════════════════════
// HERO CARD — large card for the primary featured project
// ══════════════════════════════════════════════════════════════════
const HeroBentoCard = ({ project }: { project: NotionProject }) => {
  const navigate = useNavigate();
  const gradient = PHASE_GRADIENTS[project.phase] || PHASE_GRADIENTS['Phase 3'];
  const accent = PHASE_ACCENTS[project.phase] || PHASE_ACCENTS['Phase 3'];
  const stat = NOTION_STATUS_CONFIG[project.status] || { label: project.status, color: 'text-muted-foreground' };

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
      onClick={() => navigate(`/projects/${project.slug}`)}
      className="group cursor-pointer col-span-2 md:col-span-1 row-span-2"
    >
      <div className={`relative h-full min-h-[380px] md:min-h-[440px] rounded-[2rem] md:rounded-[2.5rem] overflow-hidden border border-black/[0.08] dark:border-white/[0.08] bg-black/[0.015] dark:bg-white/[0.015] transition-all duration-700 hover:border-black/20 dark:hover:border-white/20 hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/10 dark:hover:shadow-white/5`}>
        {/* Soft structural background gradient */}
        <div className={`absolute inset-0 bg-gradient-to-br from-black/5 dark:from-white/5 to-transparent opacity-20 group-hover:opacity-40 transition-opacity duration-700`} />
        <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/40 to-transparent" />

        {/* Thumbnail image if available */}
        {project.thumbnail_url && (
          <div className="absolute inset-x-0 top-0 h-[65%] opacity-80 dark:opacity-60 transition-opacity duration-700 group-hover:opacity-100 group-hover:scale-[1.03] transform origin-top">
            <img src={project.thumbnail_url} alt="" className="w-full h-full object-cover" style={{ WebkitMaskImage: 'linear-gradient(to bottom, black 50%, transparent 100%)' }} />
          </div>
        )}

        {/* Floating subtle glow (Aceternity style) */}
        <div className="absolute top-1/4 right-0 w-64 h-64 bg-black/5 flex dark:bg-white/5 rounded-full blur-[80px] group-hover:bg-black/10 dark:group-hover:bg-white/10 transition-colors duration-700" />

        <div className="relative h-full p-7 md:p-9 flex flex-col justify-between">
          {/* Top: Tech stack pills */}
          <div className="flex flex-wrap gap-2 mb-auto">
            {project.stack.slice(0, 4).map((tech, idx) => (
              <span
                key={idx}
                className="text-[11px] font-semibold px-3 py-1.5 rounded-lg bg-black/[0.07] dark:bg-white/[0.07] text-black/70 dark:text-white/70 border border-black/[0.08] dark:border-white/[0.08] backdrop-blur-md"
              >
                {tech}
              </span>
            ))}
            {project.stack.length > 4 && (
              <span className="text-[11px] text-black/30 dark:text-white/30 self-center">+{project.stack.length - 4}</span>
            )}
          </div>

          {/* Bottom: Content */}
          <div className="space-y-4 mt-8">
            {/* Status badge */}
            <div className="flex items-center gap-3">
              <span className={`text-[10px] font-bold uppercase tracking-[0.2em] ${stat.color}`}>
                {stat.label}
              </span>
              {project.algorithm && (
                <span className="text-[10px] font-mono text-black/20 dark:text-white/20 tracking-wider">{project.algorithm}</span>
              )}
            </div>

            {/* Title */}
            <h3 className="text-2xl md:text-3xl font-black text-black dark:text-white leading-tight tracking-tight group-hover:text-primary transition-colors duration-300 font-serif">
              {project.title}
              <ArrowUpRight
                size={20}
                className="inline ml-2 opacity-0 group-hover:opacity-100 transition-all text-primary -translate-y-0.5"
              />
            </h3>

            {/* Tagline */}
            <p className="text-sm md:text-[15px] text-black/45 dark:text-white/45 leading-relaxed line-clamp-3 max-w-md">
              {project.tagline}
            </p>

            {/* Key result */}
            {project.key_result && (
              <div className="flex items-center gap-2 py-2.5 px-4 rounded-xl bg-primary/8 border border-primary/15 w-fit">
                <Zap size={13} className="text-primary flex-shrink-0" />
                <span className="text-xs font-semibold text-primary/90">{project.key_result}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// ══════════════════════════════════════════════════════════════════
// SMALL BENTO CARD — compact cards for secondary projects
// ══════════════════════════════════════════════════════════════════
const SmallBentoCard = ({ project, index }: { project: NotionProject; index: number }) => {
  const navigate = useNavigate();
  const gradient = PHASE_GRADIENTS[project.phase] || PHASE_GRADIENTS['Phase 3'];
  const accent = PHASE_ACCENTS[project.phase] || PHASE_ACCENTS['Phase 3'];
  const diff = DIFFICULTY_CONFIG[project.difficulty] || DIFFICULTY_CONFIG['Intermediate'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: 0.1 * (index + 1), ease: [0.25, 0.46, 0.45, 0.94] }}
      onClick={() => navigate(`/projects/${project.slug}`)}
      className="group cursor-pointer"
    >
      <div className={`relative h-full min-h-[200px] rounded-[2rem] overflow-hidden border border-black/[0.08] dark:border-white/[0.08] bg-black/[0.015] dark:bg-white/[0.015] transition-all duration-500 hover:border-black/20 dark:hover:border-white/20 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/5 dark:hover:shadow-white/5`}>
        {/* Soft gradient */}
        <div className={`absolute inset-0 bg-gradient-to-br from-black/[0.03] dark:from-white/[0.03] to-transparent opacity-50`} />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent" />

        {/* Thumbnail */}
        {project.thumbnail_url && (
          <div className="absolute top-0 right-0 w-3/5 h-full opacity-70 dark:opacity-50 group-hover:opacity-100 transition-opacity duration-500">
            <img src={project.thumbnail_url} alt="" className="w-full h-full object-cover rounded-tr-[2rem]" style={{ WebkitMaskImage: 'linear-gradient(to left, black 20%, transparent 100%)' }} />
          </div>
        )}

        <div className="relative h-full p-5 md:p-6 flex flex-col justify-between">
          {/* Title */}
          <h3 className="text-lg font-bold text-black dark:text-white leading-snug group-hover:text-primary transition-colors flex items-center gap-1.5 font-serif">
            {project.title}
            <ArrowUpRight
              size={14}
              className="opacity-0 group-hover:opacity-100 transition-all text-primary flex-shrink-0"
            />
          </h3>

          {/* Tagline */}
          <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2 mt-2">
            {project.tagline}
          </p>

          {/* Bottom meta */}
          <div className="flex items-center justify-between mt-4 pt-3 border-t border-black/[0.06] dark:border-white/[0.06]">
            <div className="flex flex-wrap gap-1.5">
              {project.stack.slice(0, 3).map((tech, idx) => (
                <span key={idx} className="text-[9px] font-medium px-2 py-0.5 rounded-md bg-black/[0.05] dark:bg-white/[0.05] text-muted-foreground border border-black/[0.05] dark:border-white/[0.05]">
                  {tech}
                </span>
              ))}
            </div>
            <span className={`text-[10px] font-semibold ${diff.color}`}>{project.difficulty}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// ══════════════════════════════════════════════════════════════════
// SCROLL CARD — for the horizontal scroll row
// ══════════════════════════════════════════════════════════════════
const ScrollCard = ({ project, index }: { project: NotionProject; index: number }) => {
  const navigate = useNavigate();
  const gradient = PHASE_GRADIENTS[project.phase] || PHASE_GRADIENTS['Phase 3'];
  const accent = PHASE_ACCENTS[project.phase] || PHASE_ACCENTS['Phase 3'];

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: 0.08 * index }}
      onClick={() => navigate(`/projects/${project.slug}`)}
      className="group cursor-pointer flex-shrink-0 w-[300px] md:w-[340px]"
    >
      <div className={`relative h-[220px] rounded-[2rem] overflow-hidden border border-black/[0.08] dark:border-white/[0.08] bg-black/[0.015] dark:bg-white/[0.015] transition-all duration-500 hover:border-black/20 dark:hover:border-white/20 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/5 dark:hover:shadow-white/5`}>
        <div className={`absolute inset-0 bg-gradient-to-br from-black/[0.03] dark:from-white/[0.03] to-transparent opacity-50`} />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/10 to-transparent" />

        <div className="relative h-full p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-black/25 dark:text-white/25 uppercase tracking-wider">{project.phase}</span>
            {project.key_result && (
              <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-primary/10 border border-primary/15">
                <Zap size={9} className="text-primary" />
                <span className="text-[9px] font-semibold text-primary/80">{project.key_result}</span>
              </div>
            )}
          </div>

          <div>
            <h3 className="text-base font-bold text-black dark:text-white leading-snug group-hover:text-primary transition-colors mb-2 font-serif">
              {project.title}
              <ArrowUpRight size={12} className="inline ml-1 opacity-0 group-hover:opacity-100 text-primary" />
            </h3>
            <p className="text-[11px] text-black/35 dark:text-white/35 line-clamp-2 leading-relaxed">{project.tagline}</p>
            <div className="flex gap-1.5 mt-3">
              {project.stack.slice(0, 3).map((t, i) => (
                <span key={i} className="text-[9px] px-2 py-0.5 rounded bg-black/[0.05] dark:bg-white/[0.05] text-black/35 dark:text-white/35 border border-black/[0.04] dark:border-white/[0.04]">{t}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// ══════════════════════════════════════════════════════════════════
// MAIN SECTION
// ══════════════════════════════════════════════════════════════════
const ProjectsSection = () => {
  const ref = useRef(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const navigate = useNavigate();
  const { featuredProjects, projects, loading } = useProjects();
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // Fall back to all projects (sorted) if no featured ones
  const displayProjects = featuredProjects.length > 0
    ? featuredProjects
    : [...projects].sort((a, b) => a.order - b.order).slice(0, 6);

  // The first project is the hero, next 2 are small bento, rest go in scroll row
  const heroProject = displayProjects[0];
  const sideProjects = displayProjects.slice(1, 3);
  const scrollProjects = displayProjects.slice(3);

  const updateScrollState = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  };

  useEffect(() => {
    updateScrollState();
    const el = scrollRef.current;
    if (el) el.addEventListener('scroll', updateScrollState);
    return () => { if (el) el.removeEventListener('scroll', updateScrollState); };
  }, [displayProjects]);

  const scroll = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir === 'left' ? -360 : 360, behavior: 'smooth' });
  };

  // Loading skeleton
  if (loading) {
    return (
      <section id="projects" ref={ref} className="relative min-h-[60vh] px-6 lg:px-20 py-32">
        <div className="max-w-6xl w-full mx-auto space-y-12">
          <div className="space-y-4">
            <div className="h-14 w-80 bg-black/[0.04] dark:bg-white/[0.04] rounded-xl animate-pulse" />
            <div className="h-[2px] w-32 bg-black/[0.04] dark:bg-white/[0.04]" />
            <div className="h-5 w-96 bg-black/[0.03] dark:bg-white/[0.03] rounded-full animate-pulse" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="min-h-[440px] rounded-3xl bg-black/[0.02] dark:bg-white/[0.02] border border-black/[0.04] dark:border-white/[0.04] animate-pulse" />
            <div className="flex flex-col gap-5">
              <div className="min-h-[200px] rounded-2xl bg-black/[0.02] dark:bg-white/[0.02] border border-black/[0.04] dark:border-white/[0.04] animate-pulse" />
              <div className="min-h-[200px] rounded-2xl bg-black/[0.02] dark:bg-white/[0.02] border border-black/[0.04] dark:border-white/[0.04] animate-pulse" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  // No projects at all — don't render section
  if (!heroProject) return null;

  return (
    <section id="projects" ref={ref} className="relative min-h-screen px-6 lg:px-20 py-32">
      <div className="max-w-6xl w-full mx-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-12"
        >
          {/* Header */}
          <div className="space-y-4">
            <motion.h2
              initial={{ opacity: 0, x: -20 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-5xl lg:text-6xl font-bold"
            >
              Featured <span className="text-primary">Work</span>
            </motion.h2>
            <motion.div
              initial={{ scaleX: 0 }}
              animate={isInView ? { scaleX: 1 } : {}}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="h-[2px] w-32 bg-gradient-to-r from-primary to-transparent origin-left"
            />
            <motion.p
              initial={{ opacity: 0 }}
              animate={isInView ? { opacity: 1 } : {}}
              transition={{ delay: 0.4 }}
              className="text-muted-foreground max-w-lg"
            >
              Projects that solve real problems — not tutorials repackaged as portfolio pieces.
            </motion.p>
          </div>

          {/* ── Bento Grid ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Hero card (left, spans 2 rows) */}
            <HeroBentoCard project={heroProject} />

            {/* Right column: 2 stacked smaller cards */}
            <div className="flex flex-col gap-5">
              {sideProjects.map((project, i) => (
                <SmallBentoCard key={project.slug} project={project} index={i} />
              ))}
            </div>
          </div>

          {/* ── Horizontal scroll row (if >3 featured) ── */}
          {scrollProjects.length > 0 && (
            <div className="relative">
              {/* Scroll controls */}
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-black/20 dark:text-white/20 uppercase tracking-[0.2em]">
                  More Projects
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => scroll('left')}
                    disabled={!canScrollLeft}
                    className="w-8 h-8 rounded-full border border-black/[0.08] dark:border-white/[0.08] flex items-center justify-center text-muted-foreground hover:text-black dark:hover:text-white hover:border-black/20 dark:hover:border-white/20 transition-all disabled:opacity-20 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <button
                    onClick={() => scroll('right')}
                    disabled={!canScrollRight}
                    className="w-8 h-8 rounded-full border border-black/[0.08] dark:border-white/[0.08] flex items-center justify-center text-muted-foreground hover:text-black dark:hover:text-white hover:border-black/20 dark:hover:border-white/20 transition-all disabled:opacity-20 disabled:cursor-not-allowed"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>

              {/* Scroll container */}
              <div
                ref={scrollRef}
                className="flex gap-5 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent scroll-smooth"
                style={{ scrollbarWidth: 'thin' }}
              >
                {scrollProjects.map((project, i) => (
                  <ScrollCard key={project.slug} project={project} index={i} />
                ))}
              </div>

              {/* Fade edges */}
              {canScrollLeft && (
                <div className="absolute left-0 top-12 bottom-0 w-16 bg-gradient-to-r from-background to-transparent pointer-events-none z-10" />
              )}
              {canScrollRight && (
                <div className="absolute right-0 top-12 bottom-0 w-16 bg-gradient-to-l from-background to-transparent pointer-events-none z-10" />
              )}
            </div>
          )}

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ delay: 0.8 }}
            className="flex justify-center pt-6"
          >
            <button
              onClick={() => navigate('/projects')}
              className="group inline-flex items-center gap-3 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
            >
              <span className="relative">
                View all projects
                <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-primary group-hover:w-full transition-all duration-300" />
              </span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default ProjectsSection;
