import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Briefcase, Calendar } from 'lucide-react';
import { TracingBeam } from './ui/tracing-beam';

const experiences = [
  {
    role: 'AI Engineer Intern',
    company: 'Shelter4u.in',
    period: 'May 2025 - July 2025',
    description: 'Building AI-powered automation and predictive tools for real estate technology',
    responsibilities: [
      'Developed AI automation tools that reduced manual workload by 40% across customer operations',
      'Built customer-facing micro-sites with React and Next.js, integrating Google Analytics for acquisition tracking',
      'Created AI prototypes for real estate predictive insights, lead scoring, and property recommendation systems',
      'Implemented full-stack solutions combining ML models with production-ready web interfaces'
    ],
    impact: 'Reduced manual workload by 40%, improved lead conversion insights with AI-driven scoring'
  },
  {
    role: 'Founder & AI Researcher',
    company: 'Ravion Lab',
    period: '2024 — Present',
    description: 'Building multi-agent AI systems and autonomous research infrastructure',
    responsibilities: [
      'Leading research on multi-agent AI architectures that solve complex business problems autonomously',
      'Fine-tuning large language models (Mistral-7B) using QLoRA and Unsloth with 4-bit quantization',
      'Developing RAV (Research AI Assistant)—a JARVIS-like agent with RAG pipelines, Whisper integration, and Telegram interface',
      'Building ScholarView—an AI research analysis tool that scrapes, analyzes, and visualizes emerging AI/ML trends'
    ],
    impact: 'Published research prototypes, secured Runner-up at Parul University Hackathon'
  },
  {
    role: 'Independent AI Researcher',
    company: 'Personal Projects',
    period: '2023 — Present',
    description: 'Experimenting with privacy-first AI, voice assistants, and research automation',
    responsibilities: [
      'Built MailMind—a voice-enabled AI assistant for email automation, scheduling, and task management',
      'Developed Privacy Protection Chatbot achieving 85% accuracy in detecting and masking sensitive data across 500+ messages',
      'Created SafeMADS—an AI medical companion that predicts harmful drug interactions and assists medical students'
    ],
    impact: 'Runner-up at Parul University Hackathon with SafeMADS (100+ teams), completed 5+ AI projects'
  }
];

const ExperienceSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="experience" ref={ref} className="relative min-h-screen px-6 lg:px-20 py-32">
      <div className="max-w-6xl w-full mx-auto">
        <TracingBeam>
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
            transition={{ duration: 0.8 }}
            className="space-y-12"
          >
            <div className="space-y-4">
              <motion.h2
                initial={{ opacity: 0, x: -20 }}
                animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-5xl lg:text-6xl font-bold"
              >
                Experience
              </motion.h2>
              <motion.div
                initial={{ scaleX: 0 }}
                animate={isInView ? { scaleX: 1 } : { scaleX: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="h-[2px] w-32 bg-gradient-to-r from-primary to-transparent origin-left"
              />
            </div>

            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-primary via-primary/50 to-transparent hidden lg:block" />

              <div className="space-y-16">
                {experiences.map((exp, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -50 }}
                    animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -50 }}
                    transition={{ duration: 0.6, delay: 0.4 + index * 0.2 }}
                    className="relative lg:pl-12 group"
                  >
                    {/* Timeline dot */}
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={isInView ? { scale: 1 } : { scale: 0 }}
                      transition={{ duration: 0.4, delay: 0.5 + index * 0.2 }}
                      className="absolute left-0 top-6 w-4 h-4 rounded-full bg-primary border-4 border-background hidden lg:block"
                    >
                      <div className="absolute inset-0 bg-primary rounded-full blur-md -z-10" />
                    </motion.div>

                    <div className="relative p-8 border border-border/50 rounded-2xl bg-card/30 backdrop-blur-sm hover:bg-card/50 transition-all duration-300 hover:border-primary/30">
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                      
                      <div className="relative space-y-4">
                        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-2">
                          <div>
                            <h3 className="text-2xl font-bold text-foreground">{exp.role}</h3>
                            <p className="text-lg text-primary font-medium">{exp.company}</p>
                          </div>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Calendar size={16} />
                            <span className="text-sm">{exp.period}</span>
                          </div>
                        </div>

                        <p className="text-muted-foreground">{exp.description}</p>

                        <div className="space-y-3">
                          {exp.responsibilities.map((resp, idx) => (
                            <div key={idx} className="flex items-start gap-3">
                              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                              <span className="text-sm text-muted-foreground">{resp}</span>
                            </div>
                          ))}
                        </div>

                        <div className="pt-4 border-t border-border/50">
                          <div className="flex items-center gap-2 text-sm">
                            <Briefcase size={16} className="text-primary" />
                            <span className="font-medium text-foreground">Impact:</span>
                            <span className="text-muted-foreground">{exp.impact}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </TracingBeam>
      </div>
    </section>
  );
};

export default ExperienceSection;
