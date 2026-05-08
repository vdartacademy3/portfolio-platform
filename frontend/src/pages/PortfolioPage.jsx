import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ExternalLink, Link2 } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { Avatar } from '../components/Avatar';
import { SectionHeading } from '../components/SectionReveal';

export function PortfolioPage({ showNotice }) {
  return <GalleryLanding showNotice={showNotice} />;
}

function GalleryLanding({ showNotice }) {
  const [portfolios, setPortfolios] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/api/portfolios/')
      .then(setPortfolios)
      .catch((e) => showNotice(e.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative min-h-[70vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0d1117] via-[#0d1f1a] to-[#0d1117]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,212,170,0.1),transparent_70%)]" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />
        <div className="section-container relative z-10 py-32 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#00d4aa]/10 text-[#00d4aa] border border-[#00d4aa]/20 mb-6">
              Student Portfolio Platform
            </span>
            <h1 className="text-5xl sm:text-7xl font-black text-white leading-tight mb-6">
              Showcase Your<br /><span className="gradient-text">Best Work</span>
            </h1>
            <p className="text-slate-400 text-xl max-w-2xl mx-auto mb-10">
              Build a professional portfolio with projects, skills, education, certifications, and achievements — all in one place.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <button
                onClick={() => document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth' })}
                className="btn-primary px-8 py-3 text-base"
              >
                Browse Portfolios
              </button>
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 px-8 py-3 text-base rounded-xl border border-white/20 bg-white/10 text-white hover:border-[#00d4aa] hover:bg-[#00d4aa]/10 hover:text-[#00d4aa] font-semibold transition-all"
              >
                Create Portfolio
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Gallery */}
      <div className="section-container py-20">
        <SectionHeading id="gallery" eyebrow="Portfolio Gallery" title="Explore Student Work" />
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card p-6 animate-pulse">
                <div className="flex gap-3 mb-4">
                  <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-white/5" />
                  <div className="flex-1">
                    <div className="h-4 bg-slate-200 dark:bg-white/5 rounded mb-2 w-3/4" />
                    <div className="h-3 bg-slate-200 dark:bg-white/5 rounded w-1/2" />
                  </div>
                </div>
                <div className="h-16 bg-slate-200 dark:bg-white/5 rounded mb-4" />
                <div className="h-9 bg-slate-200 dark:bg-white/5 rounded" />
              </div>
            ))}
          </div>
        ) : portfolios.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {portfolios.map((p, i) => (
              <GalleryCard key={p.username} item={p} index={i} showNotice={showNotice} />
            ))}
          </div>
        ) : (
          <div className="card p-16 text-center">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No portfolios yet</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-6">Be the first to create a portfolio!</p>
            <Link to="/auth" className="btn-primary">Create First Portfolio</Link>
          </div>
        )}
      </div>
    </div>
  );
}

function GalleryCard({ item, index, showNotice }) {
  function copyLink() {
    const url = `${window.location.origin}/u/${item.username}`;
    navigator.clipboard.writeText(url).then(() => showNotice('Portfolio link copied!'));
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
      whileHover={{ y: -4 }}
      className="card p-6 flex flex-col gap-4 hover:border-[#00d4aa]/40 transition-colors"
    >
      <div className="flex items-center gap-3">
        <Avatar profile={item} size="md" />
        <div>
          <h3 className="font-bold text-slate-900 dark:text-white">{item.display_name || item.username}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">{item.headline || 'Student Developer'}</p>
        </div>
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-3">
        {item.bio || 'A student portfolio with practical work and career-ready details.'}
      </p>
      <div className="flex gap-2">
        <span className="badge">{item.project_count} Projects</span>
        <span className="badge">{item.skill_count} Skills</span>
        <span className="badge">{item.visitor_count} Views</span>
      </div>
      <div className="flex gap-2">
        <Link to={`/u/${item.username}`} className="btn-primary flex-1 justify-center">
          <ExternalLink size={14} /> View Portfolio
        </Link>
        <button onClick={copyLink} className="btn-secondary px-3" title="Copy link">
          <Link2 size={14} />
        </button>
      </div>
    </motion.article>
  );
}
