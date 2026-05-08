import { motion, AnimatePresence } from 'framer-motion';
import { X, Github, ExternalLink, Calendar, Users, User, Tag } from 'lucide-react';
import { mediaUrl, dateRange } from '../lib/api';

export function ProjectDetailModal({ project, onClose }) {
  if (!project) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[200] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.93, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.93, y: 24 }}
          transition={{ type: 'spring', stiffness: 280, damping: 26 }}
          className="card w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-glass"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Image */}
          {project.image ? (
            <div className="aspect-video overflow-hidden rounded-t-2xl">
              <img
                src={mediaUrl(project.image)}
                alt={project.title}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="aspect-video bg-gradient-to-br from-[#00d4aa]/10 to-cyan-400/5 rounded-t-2xl flex items-center justify-center">
              <span className="text-6xl">🚀</span>
            </div>
          )}

          <div className="p-6 flex flex-col gap-5">
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white">{project.title}</h2>
                {project.role && (
                  <p className="text-[#00d4aa] font-semibold text-sm mt-0.5">{project.role}</p>
                )}
              </div>
              <button onClick={onClose} className="btn-ghost p-1.5 h-auto shrink-0">
                <X size={18} />
              </button>
            </div>

            {/* Meta row */}
            <div className="flex flex-wrap gap-3 text-sm">
              {project.start_date && (
                <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <Calendar size={13} />
                  {dateRange(project.start_date, project.end_date)}
                </span>
              )}
              <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                {project.project_type === 'team' ? <Users size={13} /> : <User size={13} />}
                {project.project_type === 'team' ? 'Team Project' : 'Solo Project'}
              </span>
            </div>

            {/* Description */}
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              {project.description}
            </p>

            {/* Tech stack */}
            {(project.technologies || []).length > 0 && (
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                  <Tag size={11} /> Technologies
                </p>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((t) => (
                    <span key={t} className="badge">{t}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Links */}
            {(project.github_url || project.live_url) && (
              <div className="flex gap-3 pt-2 border-t border-slate-100 dark:border-white/5">
                {project.github_url && (
                  <a href={project.github_url} target="_blank" rel="noreferrer" className="btn-secondary flex-1 justify-center">
                    <Github size={15} /> View Source
                  </a>
                )}
                {project.live_url && (
                  <a href={project.live_url} target="_blank" rel="noreferrer" className="btn-primary flex-1 justify-center">
                    <ExternalLink size={15} /> Live Demo
                  </a>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
