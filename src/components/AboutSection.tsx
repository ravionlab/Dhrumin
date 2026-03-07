import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

const AboutSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="about" ref={ref} className="relative min-h-screen flex items-center px-6 lg:px-20 py-32">
      <div className="max-w-6xl w-full mx-auto">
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
              About
            </motion.h2>
            <motion.div
              initial={{ scaleX: 0 }}
              animate={isInView ? { scaleX: 1 } : { scaleX: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="h-[2px] w-32 bg-gradient-to-r from-primary to-transparent origin-left"
            />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="grid lg:grid-cols-2 gap-12 items-start"
          >
            <div className="space-y-6 text-lg text-muted-foreground leading-relaxed">
              <p>
                I'm an AI researcher and engineer focused on building systems that make intelligence more accessible and useful. 
                I work at the intersection of language models, automation, and agent-based architectures, and I enjoy turning 
                complex ideas into practical tools that people can actually use.
              </p>
              <p>
                I care about clarity, privacy, and real-world impact. Whether I'm experimenting with model fine-tuning, designing 
                research assistants, or exploring autonomous agent workflows, my goal is always the same: build AI that genuinely 
                helps people think, create, and work better.
              </p>
              <p>
                I'm currently developing <span className="text-foreground font-medium">Ravion Lab</span> — a long-term vision for 
                personalized and autonomous intelligent systems — while continuing to sharpen my engineering and research skills 
                through hands-on projects and collaborations.
              </p>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="relative"
            >
              <div className="relative p-8 border border-border/50 rounded-2xl bg-card/50 backdrop-blur-sm">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent rounded-2xl" />
                <div className="relative space-y-6">
                  <h3 className="text-2xl font-semibold">Focus Areas</h3>
                  <ul className="space-y-4">
                    {[
                      'Language model fine-tuning and optimization',
                      'Multi-agent architectures and autonomous systems',
                      'Privacy-preserving AI design',
                      'Research automation and intelligent tools'
                    ].map((item, index) => (
                      <motion.li
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
                        transition={{ duration: 0.5, delay: 0.7 + index * 0.1 }}
                        className="flex items-start gap-3"
                      >
                        <span className="mt-1.5 w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                        <span className="text-muted-foreground">{item}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default AboutSection;
