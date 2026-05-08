import { motion } from 'framer-motion';
import { X, Check } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const THEME_OPTIONS = [
  { id: 'dark',         label: 'Dark',         desc: 'Deep dark',      bg: '#0d1117', card: '#161b22', accent: '#00d4aa', text: '#e6edf3' },
  { id: 'light',        label: 'Light',         desc: 'Clean & bright', bg: '#ffffff', card: '#f8fafc', accent: '#00b894', text: '#0f172a' },
  { id: 'professional', label: 'Professional',  desc: 'Corporate navy', bg: '#0a0e1a', card: '#111827', accent: '#6366f1', text: '#f9fafb' },
  { id: 'minimal',      label: 'Minimal',       desc: 'Pure & simple',  bg: '#fafaf9', card: '#f5f5f4', accent: '#0ea5e9', text: '#1c1917' },
];

const LAYOUT_OPTIONS = [
  { id: 'default',  label: 'Default',  desc: 'Balanced spacing' },
  { id: 'compact',  label: 'Compact',  desc: 'Dense information' },
  { id: 'spacious', label: 'Spacious', desc: 'Airy & open' },
];

export function ThemeSwitcher({ onClose }) {
  const { theme, setTheme, layout, setLayout } = useTheme();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: -8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -8 }}
      transition={{ duration: 0.15 }}
      className="fixed top-20 right-4 z-50 w-72 rounded-2xl shadow-xl p-4"
      style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-sm" style={{ color: 'var(--text)' }}>Appearance</h3>
        <button
          onClick={onClose}
          className="btn-ghost"
          style={{ padding: '0.25rem', minWidth: 'auto' }}
        >
          <X size={14} />
        </button>
      </div>

      {/* Theme */}
      <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
        Theme
      </p>
      <div className="grid grid-cols-2 gap-2 mb-4">
        {THEME_OPTIONS.map((t) => {
          const active = theme === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTheme(t.id)}
              className="relative flex flex-col items-start gap-1.5 p-2.5 rounded-xl transition-all text-left"
              style={{
                border: `2px solid ${active ? t.accent : 'var(--border-soft)'}`,
                backgroundColor: active ? `${t.accent}18` : 'transparent',
              }}
            >
              {/* Mini preview */}
              <div
                className="w-full h-9 rounded-lg flex items-center justify-center gap-1.5"
                style={{ backgroundColor: t.bg }}
              >
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: t.accent }} />
                <div className="flex flex-col gap-0.5">
                  <div className="w-8 h-1 rounded-full" style={{ backgroundColor: t.text, opacity: 0.5 }} />
                  <div className="w-5 h-1 rounded-full" style={{ backgroundColor: t.text, opacity: 0.25 }} />
                </div>
                <div className="w-5 h-3 rounded" style={{ backgroundColor: t.accent, opacity: 0.8 }} />
              </div>
              <span className="text-xs font-semibold" style={{ color: 'var(--text)' }}>{t.label}</span>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{t.desc}</span>
              {active && (
                <div
                  className="absolute top-2 right-2 w-4 h-4 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: t.accent }}
                >
                  <Check size={9} color="#fff" />
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Layout */}
      <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
        Layout
      </p>
      <div className="flex flex-col gap-1.5">
        {LAYOUT_OPTIONS.map((l) => {
          const active = layout === l.id;
          return (
            <button
              key={l.id}
              onClick={() => setLayout(l.id)}
              className="flex items-center justify-between px-3 py-2 rounded-xl transition-all text-left"
              style={{
                border: `1px solid ${active ? 'var(--accent)' : 'var(--border-soft)'}`,
                backgroundColor: active ? 'var(--bg-tertiary)' : 'transparent',
                color: active ? 'var(--accent)' : 'var(--text-muted)',
              }}
            >
              <div>
                <p className="text-xs font-semibold">{l.label}</p>
                <p className="text-xs" style={{ color: 'var(--text-subtle)' }}>{l.desc}</p>
              </div>
              {active && <Check size={14} style={{ color: 'var(--accent)' }} />}
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
