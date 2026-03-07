import { useTheme } from "next-themes";
import { useEffect, useRef, useState, useCallback } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

export const InteractiveGrid = ({ className = "", fadeOnScroll = false }: { className?: string; fadeOnScroll?: boolean; [key: string]: any }) => {
  const { resolvedTheme } = useTheme();
  const [mousePosition, setMousePosition] = useState({ x: -1000, y: -1000 });
  const [isHovered, setIsHovered] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // A single particle in the fireball's tail
  type Particle = {
    x: number;
    y: number;
    size: number;
    life: number;
    maxLife: number;
    vx: number;
    vy: number;
  };

  const particlesRef = useRef<Particle[]>([]);
  const animFrame = useRef(0);
  const isLight = resolvedTheme === "light";

  // Optional: Fade out grid on scroll then fade back in
  const { scrollY } = useScroll();
  // Fades out between 0-600px, but remains slightly visible (0.25 opacity)
  const opacity = useTransform(scrollY, [0, 600], [1, 0.25]);

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    const updateMousePosition = (ev: MouseEvent) => {
      setMousePosition({ x: ev.clientX, y: ev.clientY });
      setIsHovered(true);
      
      // Emit 2-4 new particles every mouse move to build the chaotic fireball
      const emissionCount = Math.floor(Math.random() * 3) + 2;
      for(let i=0; i<emissionCount; i++) {
        particlesRef.current.push({
          x: ev.clientX + (Math.random() * 10 - 5), // Spread out the core slightly
          y: ev.clientY + (Math.random() * 10 - 5),
          size: Math.random() * 6 + 2, // Varied burning sizes
          life: 1, // Start fully alive
          maxLife: Math.random() * 30 + 15, // How long it burns for
          vx: (Math.random() - 0.5) * 1.5, // Drift outwards
          vy: (Math.random() - 0.5) * 1.5 - 0.5 // Drift slightly upwards like smoke/heat
        });
      }
      
      clearTimeout(timeout);
      timeout = setTimeout(() => setIsHovered(false), 200); 
    };
    
    window.addEventListener("mousemove", updateMousePosition);
    return () => {
        window.removeEventListener("mousemove", updateMousePosition);
        clearTimeout(timeout);
    };
  }, []);

  // Fireball Render Loop
  const renderComet = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear frame completely
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Filter dead particles and render the living ones
    particlesRef.current = particlesRef.current.filter(p => {
        p.life -= 1; // Age the particle
        
        if (p.life <= -p.maxLife) return false;

        // Apply physics
        p.x += p.vx;
        p.y += p.vy;
        
        // Shrink particle as it dies
        const lifePercent = Math.max(0, 1 + (p.life / p.maxLife));
        const currentSize = p.size * lifePercent;

        if (currentSize > 0) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, currentSize, 0, Math.PI * 2);

            // True flame colors based on theme
            if (isLight) {
                // In light mode, it's an inky dark flame to contrast the white grid
                ctx.fillStyle = `rgba(0,0,0, ${lifePercent * 0.7})`;
                ctx.shadowColor = `rgba(0,0,0, ${lifePercent * 0.3})`;
            } else {
                // In dark mode, it's a brilliant, burning Cyan/Orange flame based on your design language
                ctx.fillStyle = `rgba(34,211,238, ${lifePercent})`;
                // Core is white-hot, edges are cyan
                ctx.shadowColor = `rgba(34,211,238, ${lifePercent * 0.8})`; 
            }

            ctx.shadowBlur = 10 * lifePercent;
            ctx.fill();
        }

        return true;
    });

    // Draw the burning core (the actual cursor position)
    if (isHovered && mousePosition.x !== -1000) {
        ctx.beginPath();
        // Core is a larger solid ball
        ctx.arc(mousePosition.x, mousePosition.y, isLight ? 6 : 7, 0, Math.PI * 2);
        ctx.fillStyle = isLight ? '#000000' : '#ffffff';
        ctx.shadowBlur = isLight ? 15 : 25;
        ctx.shadowColor = isLight ? 'rgba(0,0,0,0.5)' : '#22d3ee';
        ctx.fill();
    }

    // Reset shadow
    ctx.shadowBlur = 0;

    animFrame.current = requestAnimationFrame(renderComet);
  }, [isHovered, isLight, mousePosition]);

  // Canvas Sizing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    
    animFrame.current = requestAnimationFrame(renderComet);
    
    return () => {
       window.removeEventListener('resize', resize);
       cancelAnimationFrame(animFrame.current);
    }
  }, [renderComet]);

  const gridSpacing = 48; 

  // Razor-sharp structural colors - The grid is fully visible all the time now
  // Increased base color slightly as requested by the user, making the grid noticeably more distinct on initial load.
  const baseLineColor = isLight ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.05)";
  
  const gridPattern = (color: string) => `
    linear-gradient(to right, ${color} 1px, transparent 1px),
    linear-gradient(to bottom, ${color} 1px, transparent 1px)
  `;

  return (
    <motion.div
      style={{ opacity: fadeOnScroll ? opacity : 1 }}
      className={`fixed inset-0 w-full h-full pointer-events-none z-0 ${className} ${isLight ? 'bg-[#fcfcfd]' : ''}`} 
    >
      {/* 1. Base Structure: A permanently visible, static, non-moving architectural grid. */}
      <div 
         className="absolute inset-0 w-full h-full"
         style={{
            backgroundImage: gridPattern(baseLineColor),
            backgroundSize: `${gridSpacing}px ${gridSpacing}px`,
            backgroundPosition: "top left",
         }}
      />
      
      {/* 2. The Interactive Canvas True Comet Layer */}
      <canvas 
         ref={canvasRef} 
         className="absolute inset-0 w-full h-full pointer-events-none z-10"
      />

      {/* 3. Global Edge Blending */}
      <div className="absolute inset-0 w-full h-full pointer-events-none z-20" 
           style={{
             background: `linear-gradient(to bottom, transparent 60%, ${isLight ? '#fcfcfd' : 'transparent'} 100%)`,
           }}
      />
    </motion.div>
  );
};

export default InteractiveGrid;
