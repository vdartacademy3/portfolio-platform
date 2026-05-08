import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, LayoutDashboard, LogIn, LogOut, Menu, X, Sun, Moon, Palette, Link2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { ThemeSwitcher } from './ThemeSwitcher';

const PORTFOLIO_SECTIONS = [
  'home', 'about', 'skills', 'experience', 'education',
  'projects', 'certifications', 'achievements', 'contact',
];

export function Navbar({ showNotice }) {
  const { isAuthed, logout } = useAuth();
  const { theme, setTheme, isDark } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [showThemeSwitcher, setShowThemeSwitcher] = useState(false);

  const isPortfolio = location.pathname.startsWith('/u/');
  const profileUsername = isPortfolio
    ? location.pathname.split('/u/')[1]?.split('/')[0]
    : null;

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 20);
      if (!isPortfolio) return;
      for (const id of [...PORTFOLIO_SECTIONS].reverse()) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 100) {
          setActiveSection(id);
          return;
        }
      }
      setActiveSection('home');
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isPortfolio]);

  function handleLogout() {
    logout();
    navigate('/');
    showNotice('Signed out successfully.');
    setMobileOpen(false);
  }

  function scrollTo(id) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMobileOpen(false);
  }

  function toggleDark() {
    setTheme(isDark ? 'light' : 'dark');
  }

  return (
    <>
      <style>{`
        .navbar-solid {
          background-color: var(--bg);
          border-bottom: 1px solid var(--border);
          box-shadow: 0 1px 8px rgba(0,0,0,0.08);
        }
        .nav-section-btn { background: none; border: none; cursor: pointer; }
        .nav-section-btn.active { color: var(--accent) !important; }
        .nav-pill-bg {
          position: absolute; inset: 0; border-radius: 0.5rem;
          background-color: var(--accent);
          opacity: 0.12;
        }
        .mobile-menu-bg {
          background-color: var(--bg);
          border-bottom: 1px solid var(--border);
        }
        .mobile-nav-btn { background: none; border: none; cursor: pointer; text-align: left; }
        .mobile-nav-btn.active {
          color: var(--accent) !important;
          background-color: var(--bg-tertiary);
        }
      `}</style>

      <motion.header
        initial={{ y: -80 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'navbar-solid' : 'bg-transparent'}`}
      >
        <div className="section-container">
          <div className="flex items-center justify-between h-16">

            {/* Brand */}
            <Link
              to="/"
              className="flex items-center gap-2 font-bold text-lg hover:opacity-80 transition-opacity"
              style={{ color: scrolled ? 'var(--text)' : '#ffffff' }}
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: 'linear-gradient(135deg,#00d4aa,#06b6d4)' }}
              >
                <Sparkles size={16} className="text-white" />
              </div>
              <span>Portfolio<span className="gradient-text">Studio</span></span>
            </Link>

            {/* Desktop section nav — only on /u/:username */}
            {isPortfolio && (
              <nav className="hidden md:flex items-center gap-0.5 overflow-x-auto no-scrollbar">
                {PORTFOLIO_SECTIONS.map((id) => (
                  <button
                    key={id}
                    onClick={() => scrollTo(id)}
                    className={`nav-section-btn relative px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors capitalize ${activeSection === id ? 'active' : ''}`}
                    style={{ color: activeSection === id ? 'var(--accent)' : scrolled ? 'var(--text-muted)' : 'rgba(255,255,255,0.75)' }}
                  >
                    {activeSection === id && <span className="nav-pill-bg" />}
                    <span className="relative">{id}</span>
                  </button>
                ))}
              </nav>
            )}

            {/* Right actions */}
            <div className="hidden md:flex items-center gap-1">
              <button
                onClick={() => setShowThemeSwitcher((v) => !v)}
                className="btn-ghost"
                style={!scrolled ? { color: 'rgba(255,255,255,0.75)' } : {}}
                aria-label="Themes"
              >
                <Palette size={16} />
              </button>
              <button
                onClick={toggleDark}
                className="btn-ghost"
                style={!scrolled ? { color: 'rgba(255,255,255,0.75)' } : {}}
                aria-label="Toggle dark mode"
              >
                {isDark ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              {isPortfolio && profileUsername && (
                <button
                  onClick={() => { navigator.clipboard.writeText(window.location.href); showNotice('Link copied!'); }}
                  className="btn-ghost"
                  style={!scrolled ? { color: 'rgba(255,255,255,0.75)' } : {}}
                  title="Copy link"
                >
                  <Link2 size={16} />
                </button>
              )}
              {isAuthed ? (
                <>
                  <Link to="/dashboard" className="btn-ghost" style={!scrolled ? { color: 'rgba(255,255,255,0.75)' } : {}}>
                    <LayoutDashboard size={16} /> Dashboard
                  </Link>
                  <button onClick={handleLogout} className="btn-secondary">
                    <LogOut size={16} /> Logout
                  </button>
                </>
              ) : (
                <Link to="/auth" className="btn-primary">
                  <LogIn size={16} /> Login
                </Link>
              )}
            </div>

            {/* Mobile hamburger */}
            <button
              className="md:hidden btn-ghost"
              style={!scrolled ? { color: 'white' } : {}}
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.18 }}
            className="mobile-menu-bg fixed top-16 left-0 right-0 z-40 shadow-xl md:hidden"
          >
            <div className="section-container py-4 flex flex-col gap-1">
              {isPortfolio && PORTFOLIO_SECTIONS.map((id) => (
                <button
                  key={id}
                  onClick={() => scrollTo(id)}
                  className={`mobile-nav-btn px-4 py-2.5 rounded-xl text-sm font-medium capitalize w-full ${activeSection === id ? 'active' : ''}`}
                  style={{ color: activeSection === id ? 'var(--accent)' : 'var(--text-muted)' }}
                >
                  {id}
                </button>
              ))}
              <div className="mt-2 pt-2 flex flex-col gap-1" style={{ borderTop: '1px solid var(--border)' }}>
                <button onClick={() => { toggleDark(); setMobileOpen(false); }} className="btn-ghost justify-start">
                  {isDark ? <Sun size={16} /> : <Moon size={16} />}
                  {isDark ? 'Light Mode' : 'Dark Mode'}
                </button>
                <button onClick={() => { setShowThemeSwitcher((v) => !v); setMobileOpen(false); }} className="btn-ghost justify-start">
                  <Palette size={16} /> Themes & Layout
                </button>
                {isAuthed ? (
                  <>
                    <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="btn-ghost justify-start">
                      <LayoutDashboard size={16} /> Dashboard
                    </Link>
                    <button onClick={handleLogout} className="btn-ghost justify-start" style={{ color: '#ef4444' }}>
                      <LogOut size={16} /> Logout
                    </button>
                  </>
                ) : (
                  <Link to="/auth" onClick={() => setMobileOpen(false)} className="btn-primary justify-start">
                    <LogIn size={16} /> Login
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showThemeSwitcher && (
          <ThemeSwitcher onClose={() => setShowThemeSwitcher(false)} />
        )}
      </AnimatePresence>
    </>
  );
}
