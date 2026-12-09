import { profile } from '@/content/site';

const SiteFooter = () => (
  <footer className="zone-footer border-t border-rule">
    <div className="mx-auto flex w-full max-w-page flex-col gap-3 px-5 py-8 font-mono text-[12px] text-ink-muted md:flex-row md:items-center md:justify-between md:px-12">
      <span>© 2026 {profile.name}</span>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <a className="hover:text-ink" href={profile.links.github} target="_blank" rel="noopener noreferrer">GitHub</a>
        <a className="hover:text-ink" href={profile.links.x} target="_blank" rel="noopener noreferrer">X</a>
        <a className="hover:text-ink" href={profile.links.lab} target="_blank" rel="noopener noreferrer">Ravion Lab</a>      </div>
    </div>
  </footer>
);

export default SiteFooter;
