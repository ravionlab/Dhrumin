const fs = require('fs');
const path = require('path');

const filesToProcess = [
  'src/pages/ProjectsPage.tsx',
  'src/pages/ProjectDetailPage.tsx',
  'src/components/ProjectsSection.tsx',
  'src/components/HeroSection.tsx',
  'src/pages/Index.tsx'
];

filesToProcess.forEach(file => {
  const filepath = path.join(__dirname, file);
  if (!fs.existsSync(filepath)) return;
  
  let content = fs.readFileSync(filepath, 'utf8');

  // Enforce Typography Hierarchy:
  // 1. Heading Elements (h1, h2, h3) should ALWAYS have `font-serif`
  content = content.replace(/<h1(.*?)className="(.*?)"/g, (match, p1, p2) => {
    if (!p2.includes('font-serif')) return `<h1${p1}className="${p2} font-serif"`;
    return match;
  });
  content = content.replace(/<h2(.*?)className="(.*?)"/g, (match, p1, p2) => {
    if (!p2.includes('font-serif')) return `<h2${p1}className="${p2} font-serif"`;
    return match;
  });
  content = content.replace(/<h3(.*?)className="(.*?)"/g, (match, p1, p2) => {
    if (!p2.includes('font-serif')) return `<h3${p1}className="${p2} font-serif"`;
    return match;
  });

  // 2. Body Text (p, span) should NOT have `font-serif` unless it's explicitly an editorial quote.
  // We'll trust the existing editorial classes for blockquotes/italic, but we want to ensure standard
  // text doesn't accidentally get serif applied globally.
  // The most common error is missing 'font-sans' on standard body copy. We will just ensure our
  // global index.css handles standard body as sans, which it does.
  
  // 3. Highlight Colors (text-primary):
  // Let's ensure text highlights properly contrast. The dark mode uses cyan, light mode uses black.
  // This was mostly handled by the earlier `replace_cyan` scripts, but let's do a sweep for any 
  // stray `text-white` inside light-themed cards that makes text invisible.
  content = content.replace(/text-white/g, 'text-black dark:text-white');
  // cleanup double replacements
  content = content.replace(/text-black dark:text-black dark:text-white/g, 'text-black dark:text-white');
  content = content.replace(/text-black\/([0-9.]+) dark:text-black dark:text-white/g, 'text-black/$1 dark:text-white');
  content = content.replace(/dark:text-white\/([0-9.]+)/g, 'dark:text-white/$1'); // preserve opacity

  fs.writeFileSync(filepath, content, 'utf8');
  console.log(`Updated typography in ${file}`);
});
