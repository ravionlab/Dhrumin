import { useEffect, useRef } from 'react';
import { useTheme } from 'next-themes';

/**
 * Neural Matrix 3D Background
 * 
 * Replaces the random "flying shards" with a deeply meaningful computational structure:
 * A 3D Neural Knowledge Graph.
 * 
 * Features:
 * 1. Nodes & Edges: Renders a 3D lattice of nodes with interconnecting synapses.
 * 2. Deep Scroll Navigation: Scrolling traverses through the network layers thoughtfully rather than a chaotic hyperdrive.
 * 3. Attention Mechanism: The cursor acts as an active attention head, forming connections to nearby nodes and drawing them in.
 */

interface NeuralNode {
  x: number;
  y: number;
  z: number;
  baseX: number;
  baseY: number;
  vx: number;
  vy: number;
  size: number;
}

const QuantumFlowBackground = () => {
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

    // --- PHYSICS CONSTANTS ---
    // Reduced particle count since we use O(N^2) for line drawing
    const NUM_NODES = Math.min(Math.floor((width * height) / 12000), 180); 
    const MAX_Z = 1500;
    const MIN_Z = 10;
    
    const mouse = { x: width / 2, y: height / 2, targetX: width / 2, targetY: height / 2 };
    let scrollOffset = window.scrollY;
    
    // Initialize Nodes in a loose 3D structural lattice rather than pure randomness
    const nodes: NeuralNode[] = [];
    for (let i = 0; i < NUM_NODES; i++) {
      nodes.push({
        x: (Math.random() - 0.5) * width * 3,
        y: (Math.random() - 0.5) * height * 3,
        z: Math.random() * MAX_Z,
        baseX: 0,
        baseY: 0, // Set during projection
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        size: Math.random() * 2 + 1,
      });
    }

    const handleMouseMove = (e: MouseEvent) => {
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
    };
    
    // Use an absolute Z-tracker driven by scroll for precise depth positioning
    const handleScroll = () => {
      scrollOffset = window.scrollY;
    };

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);

    let animationId: number;

    const animate = () => {
      mouse.x += (mouse.targetX - mouse.x) * 0.1;
      mouse.y += (mouse.targetY - mouse.y) * 0.1;

      // Primary background color
      ctx.fillStyle = '#fafafa';
      ctx.fillRect(0, 0, width, height);

      const focalLength = 400;
      const vanishX = width / 2;
      const vanishY = height / 2;

      // We will project coordinates into 2D space so we can calculate 2D line distances
      const projectedNodes: { x: number, y: number, scale: number, ref: NeuralNode }[] = [];

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];

        // Intrinsic slow drift
        n.x += n.vx;
        n.y += n.vy;

        // Determine actual Z based on structural position + global scroll offset
        // Scrolling down pushes the camera forward, effectively reducing Z
        let actualZ = n.z - (scrollOffset * 1.5);

        // Wrap around logic to keep the tunnel infinite
        while (actualZ < MIN_Z) actualZ += MAX_Z;
        while (actualZ > MAX_Z + MIN_Z) actualZ -= MAX_Z;

        const scale = focalLength / actualZ;
        
        // Perspective projection
        // We add slight mouse parallax to the entire scene
        const parallaxX = (mouse.x - vanishX) * (1 - scale) * 0.1;
        const parallaxY = (mouse.y - vanishY) * (1 - scale) * 0.1;

        n.baseX = vanishX + n.x * scale + parallaxX;
        n.baseY = vanishY + n.y * scale + parallaxY;

        // Mouse Attention Mechanism: Gravity Pull
        const dx = n.baseX - mouse.x;
        const dy = n.baseY - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        let screenX = n.baseX;
        let screenY = n.baseY;

        const attentionRadius = 250;
        if (dist < attentionRadius) {
          // Pull node towards cursor (magnetic)
          const pull = (attentionRadius - dist) / attentionRadius;
          screenX -= dx * pull * 0.15;
          screenY -= dy * pull * 0.15;
        }

        if (screenX > -100 && screenX < width + 100 && screenY > -100 && screenY < height + 100) {
           projectedNodes.push({ x: screenX, y: screenY, scale, ref: n });
        }
      }

      // Draw Neural Connections (Edges)
      ctx.lineWidth = 0.5;
      for (let i = 0; i < projectedNodes.length; i++) {
        const p1 = projectedNodes[i];
        
        // Draw lines to other nodes
        for (let j = i + 1; j < projectedNodes.length; j++) {
          const p2 = projectedNodes[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const distSq = dx * dx + dy * dy;

          const connectionThreshold = 150; // Max pixel distance to draw a line
          if (distSq < connectionThreshold * connectionThreshold) {
            const opacity = (1 - Math.sqrt(distSq) / connectionThreshold) * 0.3 * p1.scale;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(15, 23, 42, ${opacity})`; // slate-900 color
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }

        // Draw connections to the mouse (Active Inference / Attention)
        const mdx = p1.x - mouse.x;
        const mdy = p1.y - mouse.y;
        const mDistSq = mdx * mdx + mdy * mdy;
        const mouseThreshold = 250;

        if (mDistSq < mouseThreshold * mouseThreshold) {
            const mOpacity = (1 - Math.sqrt(mDistSq) / mouseThreshold) * 0.8;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(59, 130, 246, ${mOpacity})`; // bright blue attention beam
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
        }

        // Render the actual Node
        ctx.beginPath();
        const drawSize = p1.ref.size * p1.scale;
        ctx.arc(p1.x, p1.y, Math.max(0.5, drawSize), 0, Math.PI * 2);
        
        // Node gets brighter and bluer when near the mouse
        const isHovered = mDistSq < 150 * 150;
        ctx.fillStyle = isHovered 
            ? `rgba(59, 130, 246, ${0.8 * p1.scale})` 
            : `rgba(15, 23, 42, ${0.4 * p1.scale})`;
            
        ctx.fill();
      }

      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, [theme, systemTheme]);

  const currentTheme = theme === 'system' ? systemTheme : theme;
  if (currentTheme !== 'light') return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
};

export default QuantumFlowBackground;
