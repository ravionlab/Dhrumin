// ════════════════════════════════════════════════════════════════
// Per-project presentation data that Notion has no fields for:
// direction, explainer video, "at a glance" strip, and the curated
// questions for the project's Ask panel.
// Everything here is drawn from the project's own write-up — no
// invented reasons or numbers.
// ════════════════════════════════════════════════════════════════

import type { AskEntry, ProjectExtras } from './types';
import type { NotionProject } from '@/hooks/useProjects';

const extras: Record<string, ProjectExtras> = {
  'kavach-ai-powered-civic-infrastructure-platform': {
    direction: 'edge-robotics',
    video: { summary: 'Explainer: a street photo goes in, potholes are boxed, and a repair ticket is routed.' },
    glance: {
      problem: 'Potholes are reported slowly and inconsistently.',
      role: 'Solo — model, API and front end',
      time: '2026',
      result: 'Shipped, live demo',
    },
  },
  'vla-vision-language-action': { direction: 'edge-robotics' },
  'rav-personal-ai-research-agent': { direction: 'agentic-infra' },
  mlvault: { direction: 'agentic-infra' },
  'safemads-ai-medical-companion': {},
  'voice-email-assistant': {},
  // Research program
  'autograd-engine': { direction: 'foundations' },
  'mini-gpt': { direction: 'foundations' },
  'diffusion-from-scratch': { direction: 'foundations' },
  'grpo-reasoning': { direction: 'foundations' },
  'robot-arm-sim': { direction: 'edge-robotics' },
  'sim2real-walker': { direction: 'edge-robotics' },
  'depth-vision-glasses': { direction: 'edge-robotics' },
  'agent-memory': { direction: 'agentic-infra' },
  'api-update-agent': { direction: 'agentic-infra' },
};

/**
 * Every project gets an illustration at /public/projects/<slug>.webp (made with
 * Codex image generation) until its explainer video exists. To add a video,
 * set video.src on that project above; the illustration becomes its poster.
 */
export const projectExtras: Record<string, ProjectExtras> = Object.fromEntries(
  Object.entries(extras).map(([slug, e]) => [
    slug,
    { ...e, video: { ...e.video, poster: e.video?.poster ?? `/projects/${slug}.webp` } },
  ]),
);

/** Curated Ask entries for a project: explicit ones first, otherwise built from the project's own fields. */
export function askForProject(p: NotionProject): AskEntry[] {
  const explicit = projectExtras[p.slug]?.ask;
  if (explicit?.length) return explicit;

  const story = p.story;
  const plan = story.plan;
  const notDone = p.status === 'Planned' || p.status === 'In Progress';
  const entries: AskEntry[] = [
    {
      q: 'What is it?',
      steps: [`→ reading ${p.title.split('—')[0].trim()}`],
      answer: story.overview?.solution || story.approach || p.tagline,
    },
  ];
  if (plan?.question) {
    entries.push({ q: 'What question does it answer?', keywords: ['research', 'question', 'why'], steps: ['→ reading the plan'], answer: plan.question });
  }
  if (plan?.learning?.length) {
    entries.push({
      q: 'What is he trying to learn?',
      keywords: ['learn', 'learning', 'skills', 'study'],
      steps: ['→ reading the plan'],
      answer: plan.learning.slice(0, 3).join('. ') + '.',
    });
  }
  if (plan?.roadmap?.length) {
    const next = plan.roadmap.find((m) => !m.done);
    const done = plan.roadmap.filter((m) => m.done).length;
    entries.push({
      q: 'Where is it now?',
      keywords: ['status', 'progress', 'next', 'roadmap', 'milestone', 'stage'],
      steps: ['→ reading the roadmap'],
      answer: `${done} of ${plan.roadmap.length} milestones done.${next ? ` Next: ${next.step.charAt(0).toLowerCase()}${next.step.slice(1)}.` : ''}`,
    });
  }
  if (p.stack.length) {
    entries.push({
      q: notDone ? 'What will it be built with?' : 'What is it built with?',
      keywords: ['stack', 'tools', 'tech', 'built'],
      steps: ['→ reading stack'],
      answer: `${p.stack.join(', ')}.`,
    });
  }
  const result = p.key_result || story.overview?.best_result;
  if (result) {
    entries.push({
      q: p.status === 'Planned' ? 'What does success look like?' : notDone ? 'How far has it got?' : 'What was the result?',
      keywords: ['result', 'target', 'success', 'goal'],
      steps: ['→ reading results'],
      answer: result,
    });
  }
  if (story.key_insight) {
    entries.push({
      q: 'What did he learn?',
      steps: ['→ reading write-up'],
      answer: story.key_insight.split('\n').filter(Boolean).slice(0, 3).join(' '),
    });
  }
  return entries;
}
