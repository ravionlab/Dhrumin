import { useEffect, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Github, Linkedin, Mail, ExternalLink, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import Navigation from '@/components/Navigation';
import HeroSection from '@/components/HeroSection';
import AboutSection from '@/components/AboutSection';
import RavionLabSection from '@/components/RavionLabSection';
import ExperienceSection from '@/components/ExperienceSection';
import ProjectsSection from '@/components/ProjectsSection';
import CompetenciesSection from '@/components/CompetenciesSection';
import ContactSection from '@/components/ContactSection';
import PremiumGrid from '@/components/InteractiveGrid';

const Index = () => {
  const [activeSection, setActiveSection] = useState('home');
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    const handleScroll = () => {
      const sections = ['home', 'about', 'ravion', 'experience', 'projects', 'competencies', 'contact'];
      const current = sections.find(section => {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          return rect.top <= 100 && rect.bottom >= 100;
        }
        return false;
      });
      if (current) setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="relative min-h-screen bg-transparent dark:bg-gradient-to-br dark:from-background dark:via-[hsl(240_12%_5%)] dark:to-[hsl(240_15%_8%)]">
      {/* Premium dot+line grid — same as project pages, fading out as you scroll down */}
      <PremiumGrid className="z-0" fadeOnScroll={true} />
      
      {/* Glow orbs */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[1000px] bg-primary/10 rounded-full blur-[150px] pointer-events-none animate-pulse" style={{ zIndex: 1 }} />
      <div className="fixed top-1/3 right-0 w-[600px] h-[600px] bg-accent/5 rounded-full blur-[120px] pointer-events-none" style={{ zIndex: 1 }} />

      <Navigation activeSection={activeSection} />

      <main className="relative">
        <HeroSection />
        <AboutSection />
        <RavionLabSection />
        <ExperienceSection />
        <ProjectsSection />
        <CompetenciesSection />
        <ContactSection />
      </main>

      {/* Scroll progress indicator */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-accent to-primary z-50 origin-left"
        style={{ scaleX: scrollYProgress }}
      />
    </div>
  );
};

export default Index;
