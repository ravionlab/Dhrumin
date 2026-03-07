import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Brain, Code, Database, Zap } from 'lucide-react';

const competencies = [
  {
    icon: Brain,
    title: 'LLM Fine-Tuning & Model Optimization',
    skills: [
      'Fine-tuning Mistral-7B using QLoRA and Unsloth with 4-bit quantization',
      'Transformer architectures, attention mechanisms, and custom training loops',
      'Model quantization, pruning, and inference optimization techniques',
      'RAG (Retrieval-Augmented Generation) pipelines for contextual AI systems'
    ]
  },
  {
    icon: Zap,
    title: 'AI Agents & Autonomous Systems',
    skills: [
      'Building multi-agent AI systems for autonomous problem-solving',
      'Speech-to-text integration with Whisper and voice-enabled assistants',
      'Privacy-preserving AI with sensitive data detection and masking',
      'Context-aware chatbots with memory and workflow automation'
    ]
  },
  {
    icon: Database,
    title: 'Research Tools & Data Analysis',
    skills: [
      'Web scraping and data extraction from research papers and APIs',
      'NLP-driven content analysis and trend visualization',
      'Building research dashboards with Plotly and interactive visualizations',
      'Data pipelines using Pandas, NumPy, and MongoDB'
    ]
  },
  {
    icon: Code,
    title: 'Full-Stack Development',
    skills: [
      'React, Next.js, and modern frontend architecture',
      'Backend APIs with FastAPI, Flask, and Node.js',
      'Google Cloud (Vertex AI, VMs, Storage) and AWS basics',
      'Git, API integrations, Google Analytics, and deployment workflows'
    ]
  }
];

const technologies = {
  'ML/AI': ['PyTorch', 'TensorFlow', 'Transformers', 'Hugging Face', 'Scikit-learn', 'Whisper'],
  'Languages': ['Python', 'C++', 'JavaScript', 'TypeScript'],
  'Cloud & Tools': ['Google Cloud', 'AWS', 'Colab', 'Git', 'Google Analytics'],
  'Frameworks': ['React', 'Next.js', 'FastAPI', 'Flask', 'Node.js']
};

const CompetenciesSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="competencies" ref={ref} className="relative min-h-screen px-6 lg:px-20 py-32">
      <div className="max-w-7xl w-full mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.8 }}
          className="space-y-16"
        >
          <div className="space-y-4">
            <motion.h2
              initial={{ opacity: 0, x: -20 }}
              animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-5xl lg:text-6xl font-bold"
            >
              Core Competencies
            </motion.h2>
            <motion.div
              initial={{ scaleX: 0 }}
              animate={isInView ? { scaleX: 1 } : { scaleX: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="h-[2px] w-32 bg-gradient-to-r from-primary to-transparent origin-left"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {competencies.map((competency, index) => {
              const Icon = competency.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
                  transition={{ duration: 0.6, delay: 0.4 + index * 0.1 }}
                  className="group"
                >
                  <div className="relative h-full p-8 border border-border/50 rounded-2xl bg-card/30 backdrop-blur-sm hover:bg-card/50 transition-all duration-300 hover:border-primary/30">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                    
                    <div className="relative space-y-6">
                      <div className="flex items-center gap-4">
                        <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
                          <Icon className="text-primary" size={24} />
                        </div>
                        <h3 className="text-xl font-bold">{competency.title}</h3>
                      </div>

                      <ul className="space-y-3">
                        {competency.skills.map((skill, idx) => (
                          <motion.li
                            key={idx}
                            initial={{ opacity: 0, x: -20 }}
                            animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
                            transition={{ duration: 0.5, delay: 0.5 + index * 0.1 + idx * 0.05 }}
                            className="flex items-start gap-3"
                          >
                            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                            <span className="text-sm text-muted-foreground">{skill}</span>
                          </motion.li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="space-y-8"
          >
            <h3 className="text-3xl font-bold">Technical Stack</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Object.entries(technologies).map(([category, techs], index) => (
                <motion.div
                  key={category}
                  initial={{ opacity: 0, y: 20 }}
                  animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                  transition={{ duration: 0.5, delay: 0.9 + index * 0.1 }}
                  className="space-y-4"
                >
                  <h4 className="text-sm font-semibold text-primary uppercase tracking-wider">
                    {category}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {techs.map((tech, idx) => (
                      <span
                        key={idx}
                        className="text-xs px-3 py-1.5 rounded-lg bg-muted/50 text-muted-foreground border border-border/50 hover:border-primary/30 hover:text-foreground transition-all"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default CompetenciesSection;
