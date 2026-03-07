import { motion } from "framer-motion";
import { useTheme } from "next-themes";

export const ScrollingMarquee = () => {
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === "light";

  const words = [
    { text: "AI ENGINEER", outlined: false },
    { text: "WEB DEVELOPER", outlined: true },
    { text: "RESEARCHER", outlined: false },
    { text: "SYSTEMS", outlined: true },
    { text: "INNOVATOR", outlined: false },
    { text: "COMPUTATIONAL", outlined: true },
  ];

  // Repeat the array multiple times to ensure the marquee can loop seamlessly
  const items = [...words, ...words, ...words, ...words];

  return (
    <div className="relative w-full py-8 md:py-12 overflow-hidden bg-transparent border-y border-foreground/5 z-10 flex flex-col justify-center">
      {/* Subtle background strip */}
      <div className="absolute inset-0 bg-primary/[0.02] dark:bg-primary/[0.05]" />
      
      <motion.div
        className="flex whitespace-nowrap items-center"
        animate={{ x: [0, -2800] }}
        transition={{
          repeat: Infinity,
          repeatType: "loop",
          duration: 40,
          ease: "linear",
        }}
      >
        {items.map((item, i) => (
          <span
            key={i}
            className={`text-6xl md:text-[6rem] lg:text-[7.5rem] font-black mx-6 md:mx-10 tracking-tighter uppercase ${
              item.outlined
                ? "text-transparent"
                : isLight
                ? "text-slate-900"
                : "text-white"
            }`}
            style={
              item.outlined
                ? {
                    // Stroke color changes based on theme
                    WebkitTextStroke: isLight ? "2px #334155" : "2px #cbd5e1",
                  }
                : {}
            }
          >
            {item.text}
          </span>
        ))}
      </motion.div>
    </div>
  );
};

export default ScrollingMarquee;
