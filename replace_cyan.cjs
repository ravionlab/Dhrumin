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

  // Replace text-cyan
  content = content.replace(/text-cyan-([0-9]+)\/([0-9.]+)/g, 'text-black/$2 dark:text-cyan-$1/$2');
  content = content.replace(/(?<!:)text-cyan-([0-9]+)/g, 'text-black dark:text-cyan-$1');

  // Replace border-cyan
  content = content.replace(/border-cyan-([0-9]+)\/([0-9.]+)/g, 'border-black/$2 dark:border-cyan-$1/$2');
  content = content.replace(/(?<!:)border-cyan-([0-9]+)/g, 'border-black dark:border-cyan-$1');

  // Replace bg-cyan
  content = content.replace(/bg-cyan-([0-9]+)\/([0-9.]+)/g, 'bg-black/$2 dark:bg-cyan-$1/$2');
  content = content.replace(/(?<!:)bg-cyan-([0-9]+)/g, 'bg-black dark:bg-cyan-$1');

  // Replace from-cyan
  content = content.replace(/from-cyan-([0-9]+)\/([\[\]0-9.]+)/g, 'from-black/$2 dark:from-cyan-$1/$2');
  
  // Replace via-cyan
  content = content.replace(/via-cyan-([0-9]+)\/([\[\]0-9.]+)/g, 'via-black/$2 dark:via-cyan-$1/$2');

  // Hover states
  content = content.replace(/hover:text-cyan-([0-9]+)\/([0-9.]+)/g, 'hover:text-black/$2 dark:hover:text-cyan-$1/$2');
  content = content.replace(/hover:text-cyan-([0-9]+)/g, 'hover:text-black dark:hover:text-cyan-$1');
  
  content = content.replace(/hover:border-cyan-([0-9]+)\/([0-9.]+)/g, 'hover:border-black/$2 dark:hover:border-cyan-$1/$2');
  content = content.replace(/hover:border-cyan-([0-9]+)/g, 'hover:border-black dark:hover:border-cyan-$1');

  fs.writeFileSync(filepath, content, 'utf8');
  console.log(`Updated ${file}`);
});
