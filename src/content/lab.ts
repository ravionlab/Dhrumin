// ════════════════════════════════════════════════════════════════
// Ravion Lab — first a place to LEARN, then to EXPERIMENT, then to
// BUILD. Each stage says who Dhrumin is there and shows the real work
// in it. Items are real with honest statuses; client names stay
// anonymised until permission is given.
// ════════════════════════════════════════════════════════════════

export type LabStageId = 'learn' | 'experiment' | 'build';

export interface LabItem {
  stage: Exclude<LabStageId, 'learn'>;
  name: string;
  note: string;
  status: string;
  /** Client work vs his own */
  kind: 'own' | 'client';
  href?: string;
}

export interface LabStage {
  id: LabStageId;
  label: string;
  /** Who he is at this stage */
  role: string;
  line: string;
}

export const lab = {
  url: 'https://ravionlab.com/',
  // TODO(dhrumin): tweak these lines into your own voice.
  headline: 'Ravion Lab is where I learn, experiment and build.',
  loop: 'Every build raises new questions — and they go straight back to Learn.',
  stages: [
    {
      id: 'learn',
      label: 'Learn',
      role: 'Student',
      line: 'I study the field first — research papers, permanent notes, and long brainstorm sessions.',
    },
    {
      id: 'experiment',
      label: 'Experiment',
      role: 'Researcher',
      line: 'I test ideas by building small, honest versions of them — to find out what AI can really do.',
    },
    {
      id: 'build',
      label: 'Build',
      role: 'Engineer',
      line: 'What survives gets built properly — for myself, and for real businesses.',
    },
  ] satisfies LabStage[],
  items: [
    { stage: 'experiment', kind: 'own', name: 'VLA build', note: 'Vision-language-action model — first step toward edge robotics.', status: 'in progress', href: '/projects/vla-vision-language-action' },
    { stage: 'experiment', kind: 'own', name: 'Ask RAV', note: 'This site’s own agent. Written answers now, live model next.', status: 'in progress', href: '/#ask' },
    { stage: 'build', kind: 'own', name: 'RAV', note: 'Personal research agent on a fine-tuned Mistral-7B, used through Telegram.', status: 'shipped', href: '/projects/rav-personal-ai-research-agent' },
    { stage: 'build', kind: 'client', name: 'D2C fashion store', note: 'Shopify build for an Indian ethnic-wear label — catalog of 37 products.', status: 'pre-launch' },
    { stage: 'build', kind: 'client', name: 'Real-estate lead agent', note: 'A website enquiry triggers an AI voice call to the lead within seconds.', status: 'deploying' },
  ] satisfies LabItem[],
};
