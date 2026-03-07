import { useEffect, useRef } from 'react';
import { useTheme } from 'next-themes';

/**
 * Heavenly Aurora Cloud Background
 * 
 * A combination of Ethereal Aurora Borealis waves (Option 1) 
 * and Volumetric Clouds (Option 3).
 * Uses overlapping, stretched radial gradients on a canvas, 
 * combined with heavy CSS blur to create a fluid, heavenly, 
 * and deeply calming aesthetic for Light Mode.
 */
export const HeavenlyAuroraBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme, systemTheme } = useTheme();

  useEffect(() => {
    const currentTheme = theme === 'system' ? systemTheme : theme;
    if (currentTheme !== 'light') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    // The "Clouds" and "Auroras"
    const entities: any[] = [];
    
    // Heavenly pastel palette
    const colors = [
      '147, 197, 253', // Heavenly Blue
      '244, 114, 182', // Soft Pink
      '192, 132, 252', // Ethereal Purple
      '94, 234, 212',  // Aurora Cyan
      '253, 230, 138', // Sunlight Amber
    ];

    // Create 12 large fluid volumetric forms
    for (let i = 0; i < 12; i++) {
        entities.push({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: (Math.random() * 0.5 + 0.3) * width, // Massive shapes
            vx: (Math.random() - 0.5) * 0.8, // Very slow, peaceful drift
            vy: (Math.random() - 0.5) * 0.8,
            color: colors[Math.floor(Math.random() * colors.length)],
            alpha: Math.random() * 0.3 + 0.15,
            scaleX: Math.random() * 1.5 + 0.5, // Stretch some horizontally (Aurora)
            scaleY: Math.random() * 0.8 + 0.4, // Compress vertically
            rotation: Math.random() * Math.PI * 2,
            vr: (Math.random() - 0.5) * 0.005, // Slow rotation
        });
    }

    let animationId: number;

    const animate = () => {
      // Base background: Pure heavenly white / extremely light slate
      ctx.fillStyle = '#fafbfc'; 
      ctx.fillRect(0, 0, width, height);

      // We use lighter composite to make the clouds blend and glow softly
      ctx.globalCompositeOperation = 'source-over';

      entities.forEach((e) => {
        e.x += e.vx;
        e.y += e.vy;
        e.rotation += e.vr;

        // Soft screen wrap around
        if (e.x - e.radius * 2 > width) e.x = -e.radius * 2;
        if (e.x + e.radius * 2 < 0) e.x = width + e.radius * 2;
        if (e.y - e.radius * 2 > height) e.y = -e.radius * 2;
        if (e.y + e.radius * 2 < 0) e.y = height + e.radius * 2;

        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.rotate(e.rotation);
        ctx.scale(e.scaleX, e.scaleY); 
        
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, e.radius);
        gradient.addColorStop(0, `rgba(${e.color}, ${e.alpha})`);
        gradient.addColorStop(1, `rgba(${e.color}, 0)`);
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      animationId = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, [theme, systemTheme]);

  const currentTheme = theme === 'system' ? systemTheme : theme;
  if (currentTheme !== 'light') return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      // The CSS blur is the magic: it melts the radial gradients together into fluid volumetric clouds!
      style={{ zIndex: 0, opacity: 0.8, filter: 'blur(60px)' }} 
    />
  );
};

export default HeavenlyAuroraBackground;
