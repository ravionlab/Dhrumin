import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Cpu, Network, Sparkles, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';

const RavionLabSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="ravion" ref={ref} className="relative min-h-[60vh] flex items-center px-6 lg:px-20 py-24">
      <div className="max-w-5xl w-full mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.8 }}
          className="relative"
        >
          <div className="relative p-10 lg:p-14 border border-primary/30 rounded-3xl bg-card/40 backdrop-blur-md overflow-hidden">
            {/* Animated background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-accent/5 to-transparent" />
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-3xl -z-10" />
            
            <div className="relative space-y-8">
              {/* Header */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="flex items-center gap-4"
              >
                <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20">
                  <Network className="text-primary" size={32} />
                </div>
                <div>
                  <h2 className="text-4xl lg:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-foreground to-primary">
                    Ravion Lab
                  </h2>
                  <p className="text-muted-foreground text-sm mt-1">AI Research Studio</p>
                </div>
              </motion.div>

              {/* Description */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="space-y-4 text-lg text-muted-foreground leading-relaxed"
              >
                <p>
                  Ravion Lab is my independent research workspace where I explore applications of autonomous intelligence and 
                  personalized AI systems. The studio focuses on multi-agent architectures, research automation, and tools that 
                  make complex workflows simpler and faster.
                </p>
                <p>
                  The core of this work is RAV, a personalized AI research agent I've been developing and refining through 
                  model tuning, retrieval systems, and multi-modal interfaces. Ravion Lab is where these ideas grow into 
                  experiments, prototypes, and long-term systems.
                </p>
              </motion.div>

              {/* Features Grid */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="grid sm:grid-cols-3 gap-6"
              >
                {[
                  { icon: Cpu, title: 'Multi-Agent AI', desc: 'Specialized agents working in orchestrated systems' },
                  { icon: Network, title: 'Autonomous Research', desc: 'Self-directed systems that learn and adapt' },
                  { icon: Sparkles, title: 'Real-World Impact', desc: 'Solving business problems at scale' }
                ].map((feature, index) => {
                  const Icon = feature.icon;
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.5, delay: 0.5 + index * 0.1 }}
                      className="p-6 rounded-2xl bg-background/50 border border-border/50 backdrop-blur-sm hover:border-primary/30 transition-all group"
                    >
                      <Icon className="text-primary mb-3 group-hover:scale-110 transition-transform" size={24} />
                      <h4 className="font-semibold mb-2">{feature.title}</h4>
                      <p className="text-sm text-muted-foreground">{feature.desc}</p>
                    </motion.div>
                  );
                })}
              </motion.div>

              {/* CTA */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                transition={{ duration: 0.6, delay: 0.7 }}
                className="pt-4"
              >
                <Button
                  size="lg"
                  className="group"
                  asChild
                >
                  <a href="https://ravionlab.com/" target="_blank" rel="noopener noreferrer">
                    Visit Ravion Lab
                    <ExternalLink className="ml-2 group-hover:translate-x-1 transition-transform" size={18} />
                  </a>
                </Button>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default RavionLabSection;
