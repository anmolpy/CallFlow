import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { FeatureOverview } from '../landing/components/FeatureOverview';

export function DevelopersPage() {
  const { isAuthenticated } = useAuth();

  return (
    <>
      <div className="site-width py-12 sm:py-20">
        <h1 className="site-heading">CallFlow for developers</h1>
        <nav aria-label="Developer resources" className="mt-7 flex flex-wrap gap-x-7 gap-y-4 font-semibold text-brand-600">
          <a href="#architecture">Architecture</a>
          <a href="#api-overview">REST API</a>
          <a href="#benchmarks">Testing &amp; benchmarks</a>
          <Link to="/showcase">3D phone showcase</Link>
          <a href="https://github.com/anmolpy/CallFlow" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1">
            GitHub <ArrowUpRight size={18} />
          </a>
        </nav>
      </div>
      <FeatureOverview isAuthenticated={isAuthenticated} />
    </>
  );
}
