const fs = require('fs');
const path = require('path');

const filesToProcess = [
  'src/pages/ProjectsPage.tsx',
  'src/pages/ProjectDetailPage.tsx',
  'src/components/ProjectsSection.tsx',
  'src/pages/Index.tsx',
  'src/components/Navigation.tsx',
];

filesToProcess.forEach(file => {
  const filepath = path.join(__dirname, file);
  if (!fs.existsSync(filepath)) return;
  
  let content = fs.readFileSync(filepath, 'utf8');

  // group-hover
  content = content.replace(/group-hover:bg-white\/(\[[\d.]+\]|\d+)/g, 'group-hover:bg-black/$1 dark:group-hover:bg-white/$1');
  content = content.replace(/group-hover:text-white\/(\[[\d.]+\]|\d+)/g, 'group-hover:text-black/$1 dark:group-hover:text-white/$1');
  content = content.replace(/group-hover:border-white\/(\[[\d.]+\]|\d+)/g, 'group-hover:border-black/$1 dark:group-hover:border-white/$1');

  // hover
  content = content.replace(/(?<!group-)hover:bg-white\/(\[[\d.]+\]|\d+)/g, 'hover:bg-black/$1 dark:hover:bg-white/$1');
  content = content.replace(/(?<!group-)hover:text-white\/(\[[\d.]+\]|\d+)/g, 'hover:text-black/$1 dark:hover:text-white/$1');
  content = content.replace(/(?<!group-)hover:border-white\/(\[[\d.]+\]|\d+)/g, 'hover:border-black/$1 dark:hover:border-white/$1');

  // base (negative lookbehind to ensure we don't match pseudo-classes like hover:/focus:/group-hover:)
  content = content.replace(/(?<!:)bg-white\/(\[[\d.]+\]|\d+)/g, 'bg-black/$1 dark:bg-white/$1');
  content = content.replace(/(?<!:)text-white\/(\[[\d.]+\]|\d+)/g, 'text-black/$1 dark:text-white/$1');
  content = content.replace(/(?<!:)border-white\/(\[[\d.]+\]|\d+)/g, 'border-black/$1 dark:border-white/$1');

  // Also replace some absolute 'bg-[#070709]' and 'bg-[#0a0a0c]' backgrounds in ProjectDetailPage
  content = content.replace(/bg-\[#070709\]/g, 'bg-background');
  content = content.replace(/bg-\[#0a0a0c\]/g, 'bg-card');
  content = content.replace(/bg-\[#0f0f12\]/g, 'bg-muted');

  fs.writeFileSync(filepath, content, 'utf8');
  console.log(`Updated ${file}`);
});
