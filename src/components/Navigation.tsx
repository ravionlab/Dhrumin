import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Github, Mail, Twitter, Menu, X, Sun, Moon } from 'lucide-react';
import { useTheme } from 'next-themes';

interface NavigationProps {
  activeSection: string;
}

const navItems = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'ravion', label: 'Ravion Lab' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'competencies', label: 'Skills' },
  { id: 'contact', label: 'Contact' }
];

const Navigation = ({ activeSection }: NavigationProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const { theme, setTheme } = useTheme();

  // Close mobile menu when scrolling starts
  useEffect(() => {
    const handleScroll = () => {
      if (isOpen) setIsOpen(false);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isOpen]);

  const scrollToSection = (id: string) => {
    setIsOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* ── DESKTOP SIDEBAR (Hidden on Mobile) ── */}
      <motion.nav
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="fixed left-8 top-1/2 -translate-y-1/2 z-40 hidden lg:block"
      >
        <div className="flex-col gap-6 flex items-start justify-start">
          {navItems.map(item => (
            <button key={item.id} onClick={() => scrollToSection(item.id)} className="group relative">
              <motion.div className={`h-[3px] rounded-full transition-all duration-300 ${activeSection === item.id ? 'bg-primary w-20 shadow-lg shadow-primary/50' : 'bg-border w-12 group-hover:bg-primary/70 group-hover:w-20 group-hover:shadow-md group-hover:shadow-primary/30'}`} />
              <span className="absolute left-24 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground group-hover:text-primary transition-colors whitespace-nowrap opacity-0 group-hover:opacity-100">
                {item.label}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-16 flex flex-col gap-4">
          <a href="https://github.com/Dhrumin10" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
            <Github size={20} />
          </a>
          <a href="https://x.com/Dhrumin1000" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
            <Twitter size={20} />
          </a>
          <a href="mailto:dhruminupadhyay100@gmail.com" className="text-muted-foreground hover:text-primary transition-colors">
            <Mail size={20} />
          </a>
          <button 
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="text-muted-foreground hover:text-primary transition-colors mt-2"
            title="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </motion.nav>

      {/* ── MOBILE NAVIGATION ── */}
      
      {/* Floating Hamburger Button */}
      <div className="fixed top-6 right-6 z-[60] lg:hidden">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-12 h-12 flex items-center justify-center rounded-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 backdrop-blur-md text-white shadow-xl active:scale-95 transition-all"
        >
          <AnimatePresence mode="wait">
            {isOpen ? (
              <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                <X size={20} />
              </motion.div>
            ) : (
              <motion.div key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
                <Menu size={20} />
              </motion.div>
            )}
          </AnimatePresence>
        </button>
      </div>

      {/* Full Screen Overlay Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            animate={{ opacity: 1, backdropFilter: 'blur(16px)' }}
            exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 z-50 bg-background/80 lg:hidden flex flex-col justify-center px-10"
          >
            <div className="flex flex-col gap-6">
              {navItems.map((item, i) => (
                <motion.button
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                  onClick={() => scrollToSection(item.id)}
                  className={`text-left text-3xl font-bold tracking-tight transition-colors ${
                    activeSection === item.id ? 'text-black dark:text-cyan-400' : 'text-black/60 dark:text-white/60 hover:text-black dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </motion.button>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="mt-16 flex gap-6"
            >
              <a href="https://github.com/Dhrumin10" target="_blank" rel="noopener noreferrer" className="p-3 rounded-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-black/70 dark:text-white/70 hover:text-black dark:hover:text-white transition-colors">
                <Github size={20} />
              </a>
              <a href="https://x.com/Dhrumin1000" target="_blank" rel="noopener noreferrer" className="p-3 rounded-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-black/70 dark:text-white/70 hover:text-black dark:hover:text-white transition-colors">
                <Twitter size={20} />
              </a>
              <a href="mailto:dhruminupadhyay100@gmail.com" className="p-3 rounded-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-black/70 dark:text-white/70 hover:text-black dark:hover:text-black dark:hover:text-white transition-colors">
                <Mail size={20} />
              </a>
              <button 
                onClick={() => {
                  setTheme(theme === 'dark' ? 'light' : 'dark');
                  setIsOpen(false);
                }}
                className="p-3 rounded-full bg-primary/10 border border-primary/20 text-primary hover:bg-primary/20 transition-colors"
                title="Toggle theme"
              >
                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navigation;