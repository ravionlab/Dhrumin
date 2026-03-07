const fs = require('fs');
const path = require('path');

const filesToProcess = [
  'src/pages/ProjectsPage.tsx',
  'src/pages/ProjectDetailPage.tsx',
  'src/components/ProjectsSection.tsx',
  'src/components/RavionLabSection.tsx',
  'src/components/HeroSection.tsx',
  'src/pages/Index.tsx',
  'src/components/Navigation.tsx'
];

filesToProcess.forEach(file => {
  const filepath = path.join(__dirname, file);
  if (!fs.existsSync(filepath)) return;
  
  let content = fs.readFileSync(filepath, 'utf8');

  // Replace decorations & shadows
  content = content.replace(/decoration-cyan-([0-9]+)\/([0-9.]+)/g, 'decoration-black/$2 dark:decoration-cyan-$1/$2');
  content = content.replace(/(?<!:)decoration-cyan-([0-9]+)/g, 'decoration-black dark:decoration-cyan-$1');
  
  content = content.replace(/shadow-cyan-([0-9]+)\/([0-9.]+)/g, 'shadow-black/$2 dark:shadow-cyan-$1/$2');
  content = content.replace(/(?<!:)shadow-cyan-([0-9]+)/g, 'shadow-black dark:shadow-cyan-$1');

  // Any remaining missed cyans (like dark:text-cyan without the light prefix)
  // Instead of complex regex, let's replace specific strings found in grep
  content = content.replace(/text-cyan-300\/90/g, 'text-black/90 dark:text-cyan-300/90');
  content = content.replace(/dark:text-cyan-300\/90/g, 'dark:text-cyan-300/90'); // fix double replace if happened
  content = content.replace(/text-black\/90 dark:text-black\/90 dark:text-cyan-300\/90/g, 'text-black/90 dark:text-cyan-300/90');
  
  content = content.replace(/bg-cyan-400/g, 'bg-black dark:bg-cyan-400');
  content = content.replace(/dark:bg-black dark:bg-cyan-400/g, 'dark:bg-cyan-400');
  
  content = content.replace(/to-cyan-500\/10/g, 'to-black/10 dark:to-cyan-500/10');
  
  content = content.replace(/text-black dark:text-cyan-400\/60/g, 'text-black/60 dark:text-cyan-400/60');
  
  content = content.replace(/bg-black dark:bg-cyan-500 shadow-\[0_0_8px_rgba\(34,211,238,0\.6\)\]/g, 'bg-black dark:bg-cyan-500 shadow-xl dark:shadow-[0_0_8px_rgba(34,211,238,0.6)]');
  content = content.replace(/shadow-\[0_0_6px_rgba\(34,211,238,0\.5\)\]/g, 'shadow-sm dark:shadow-[0_0_6px_rgba(34,211,238,0.5)]');
  content = content.replace(/shadow-\[0_0_6px_rgba\(34,211,238,0\.3\)\]/g, 'shadow-sm dark:shadow-[0_0_6px_rgba(34,211,238,0.3)]');
  content = content.replace(/shadow-\[0_0_18px_rgba\(34,211,238,0\.1\)\]/g, 'shadow-sm dark:shadow-[0_0_18px_rgba(34,211,238,0.1)]');
  
  // Replace the PHASE GRADIENTS to be minimal in light mode
  content = content.replace(/'from-blue-600\/30/g, "'from-black/10 dark:from-blue-600/30");
  content = content.replace(/'from-purple-500\/20/g, "'from-black/10 dark:from-purple-500/20");
  content = content.replace(/'from-amber-500\/20/g, "'from-black/10 dark:from-amber-500/20");
  content = content.replace(/'from-teal-500\/20/g, "'from-black/10 dark:from-teal-500/20");
  
  content = content.replace(/border-blue-500\/50/g, "border-black/20 dark:border-blue-500/50");
  content = content.replace(/border-amber-500\/50/g, "border-black/20 dark:border-amber-500/50");
  content = content.replace(/border-red-500\/50/g, "border-black/20 dark:border-red-500/50");
  content = content.replace(/border-emerald-500\/50/g, "border-black/20 dark:border-emerald-500/50");
  
  content = content.replace(/from-blue-500\/5/g, "from-black/5 dark:from-blue-500/5");
  content = content.replace(/from-amber-500\/5/g, "from-black/5 dark:from-amber-500/5");
  content = content.replace(/from-red-500\/5/g, "from-black/5 dark:from-red-500/5");
  content = content.replace(/from-emerald-500\/5/g, "from-black/5 dark:from-emerald-500/5");

  // Fix Navigation mobile menu links hover color
  content = content.replace(/hover:text-white/g, 'hover:text-black dark:hover:text-white');

  fs.writeFileSync(filepath, content, 'utf8');
  console.log(`Updated ${file}`);
});
