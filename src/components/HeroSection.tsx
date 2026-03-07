import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BorderBeam } from './ui/border-beam';
import { TextGenerateEffect } from './ui/text-generate-effect';

const HeroSection = () => {
  return (
    <section id="home" className="relative min-h-screen flex items-center justify-center px-6 lg:px-20">
      <div className="max-w-6xl w-full">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-8"
        >
          <div className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <TextGenerateEffect
                words="Dhrumin Upadhyay"
                className="text-6xl lg:text-8xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground via-foreground to-primary/80"
                duration={1.2}
              />
            </motion.div>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-2xl lg:text-4xl text-muted-foreground font-light"
            >
              AI/ML Engineer & Computational Thinker
            </motion.p>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="text-lg text-muted-foreground max-w-2xl leading-relaxed"
          >
            Research Builder · Front-End & Backend Hybrid Developer · Founder-Minded Technologist
            <br />
            Building intelligent software agents and scalable systems for the future of human-AI interaction.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex gap-4"
          >
            <Button
              size="lg"
              className="group relative overflow-hidden"
              onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}
            >
              <BorderBeam size={100} duration={8} delay={1} />
              <span className="relative z-10 flex items-center">
                View My Work
                <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" size={20} />
              </span>
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Get in Touch
            </Button>
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll indicator (Mouse Cursor Animation) */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1 }}
        className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 cursor-pointer"
        onClick={() => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' })}
      >
        <div className="w-[32px] h-[54px] rounded-full border-[2px] border-slate-800/20 dark:border-cyan-500/50 flex justify-center p-[6px] shadow-sm backdrop-blur-sm bg-white/5 dark:bg-transparent">
          <motion.div
            animate={{ y: [0, 20, 0], opacity: [1, 0, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            className="w-1.5 h-3 rounded-full bg-slate-800 dark:bg-gradient-to-b dark:from-white dark:via-cyan-300 dark:to-blue-500 shadow-sm"
          />
        </div>
      </motion.div>
    </section>
  );
};

export default HeroSection;
