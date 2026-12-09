import { Link } from 'react-router-dom';
import PageShell from '@/components/site/PageShell';
import { Container } from '@/components/site/Layout';

const NotFound = () => (
  <PageShell>
    <Container className="flex flex-col gap-6 py-24 md:py-32">
      <span className="label">404</span>
      <h1 className="display leading-[1.08] text-[32px] md:text-[44px]">Nothing lives at this address.</h1>
      <div className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-[14px]">
        <Link to="/" className="link">← Home</Link>
        <Link to="/projects" className="link">Projects</Link>
        <Link to="/research" className="link">Research</Link>
      </div>
    </Container>
  </PageShell>
);

export default NotFound;
