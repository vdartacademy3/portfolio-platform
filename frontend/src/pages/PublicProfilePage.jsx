import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { PortfolioLayout } from '../components/PortfolioLayout';
import { PublicProfileSkeleton } from '../components/Skeletons';

export function PublicProfilePage({ showNotice }) {
  const { username } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    setData(null);
    apiRequest(`/api/portfolio/${username}/`)
      .then(setData)
      .catch((err) => {
        if (err.message?.includes('404') || err.message?.toLowerCase().includes('not found')) {
          setNotFound(true);
        } else {
          showNotice(err.message, 'error');
        }
      })
      .finally(() => setLoading(false));
  }, [username]);

  if (loading) return <PublicProfileSkeleton />;

  if (notFound) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0d1117] to-[#0d1f1a]">
        <div className="text-center px-6">
          <p className="text-8xl mb-6">👤</p>
          <h1 className="text-3xl font-black text-white mb-3">Portfolio not found</h1>
          <p className="text-slate-400 mb-8">
            No portfolio exists for{' '}
            <span className="text-[#00d4aa] font-mono">@{username}</span>
          </p>
          <Link to="/" className="btn-primary px-6 py-3">
            <ArrowLeft size={16} /> Browse Portfolios
          </Link>
        </div>
      </div>
    );
  }

  const heroExtra = (
    <Link to="/" className="inline-flex items-center justify-center gap-2 w-full px-5 py-2.5 rounded-xl border border-white/20 bg-white/10 text-white hover:border-[#00d4aa] hover:bg-[#00d4aa]/10 hover:text-[#00d4aa] font-semibold text-sm transition-all">
      <ArrowLeft size={14} /> All Portfolios
    </Link>
  );

  return (
    <PortfolioLayout
      data={data}
      showNotice={showNotice}
      heroExtra={heroExtra}
      backLink={{ to: '/', label: 'All Portfolios' }}
    />
  );
}
