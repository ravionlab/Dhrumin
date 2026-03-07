const fs = require('fs');
const path = require('path');

const filesToProcess = [
  'src/pages/ProjectsPage.tsx',
  'src/pages/ProjectDetailPage.tsx',
  'src/components/ProjectsSection.tsx',
  'src/components/RavionLabSection.tsx',
  'src/components/HeroSection.tsx',
  'src/pages/Index.tsx'
];

filesToProcess.forEach(file => {
  const filepath = path.join(__dirname, file);
  if (!fs.existsSync(filepath)) return;
  
  let content = fs.readFileSync(filepath, 'utf8');

  // Replace specific hex colors in gradients with semantic variables
  // e.g. from-[#070709] -> from-background
  // via-[#070709]/80 -> via-background/80
  
  content = content.replace(/from-\[#070709\]/g, 'from-background');
  content = content.replace(/via-\[#070709\]/g, 'via-background');
  content = content.replace(/to-\[#070709\]/g, 'to-background');

  content = content.replace(/from-\[#0a0a0c\]/g, 'from-card');
  content = content.replace(/via-\[#0a0a0c\]/g, 'via-card');
  content = content.replace(/to-\[#0a0a0c\]/g, 'to-card');

  content = content.replace(/from-\[#0f0f12\]/g, 'from-muted');
  content = content.replace(/via-\[#0f0f12\]/g, 'via-muted');
  content = content.replace(/to-\[#0f0f12\]/g, 'to-muted');
  
  // Specific fix for ProjectDetailPage.tsx
  content = content.replace(/text-black\/40 dark:text-white\/40/g, 'text-muted-foreground');
  content = content.replace(/text-black\/65 dark:text-white\/65/g, 'text-foreground/80');

  fs.writeFileSync(filepath, content, 'utf8');
  console.log(`Updated ${file}`);
});
