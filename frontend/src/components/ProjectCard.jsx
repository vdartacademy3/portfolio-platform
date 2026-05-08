import { motion } from 'framer-motion';
import { Github, ExternalLink, BriefcaseBusiness, Users, User } from 'lucide-react';
import { mediaUrl, dateRange } from '../lib/api';

export function ProjectCard({ project, onClick }) {
  const techs = (project.technologies || []).slice(0, 5);
  const extra = (project.technologies || []).length - 5;

  return (
    <motion.article
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      onClick={onClick}
      className={`card overflow-hidden group flex flex-col ${onClick ? 'cursor-pointer' : 'cursor-default'}`}
    >
      {/* Image */}
      <div className="relative aspect-video bg-gradient-to-br from-slate-100 to-slate-200 dark:from-[#161b22] dark:to-[#21262d] overflow-hidden">
        {project.image ? (
          <img
            src={mediaUrl(project.image)}
            alt={project.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <BriefcaseBusiness size={40} className="text-slate-300 dark:text-slate-600" />
          </div>
        )}
        {/* Type badge */}
        <div className="absolute top-3 right-3">
          <span className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold bg-black/50 text-white backdrop-blur-sm">
            {project.project_type === 'team' ? <Users size={11} /> : <User size={11} />}
            {project.project_type === 'team' ? 'Team' : 'Solo'}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex flex-col flex-1 gap-3">
        <div>
          <h3 className="font-bold text-slate-900 dark:text-white text-base leading-snug mb-1">
            {project.title}
          </h3>
          {project.role && (
            <p className="text-xs text-[#00d4aa] font-semibold">{project.role}</p>
          )}
          <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 leading-relaxed">
            {project.description}
          </p>
        </div>

        {/* Date range */}
        {project.start_date && (
          <p className="text-xs text-slate-400 dark:text-slate-500">
            {dateRange(project.start_date, project.end_date)}
          </p>
        )}

        {/* Tech badges */}
        {techs.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {techs.map((t) => (
              <span key={t} className="badge">{t}</span>
            ))}
            {extra > 0 && (
              <span className="badge">+{extra}</span>
            )}
          </div>
        )}

        {/* Links */}
        {(project.github_url || project.live_url) && (
          <div className="flex gap-2 mt-auto pt-2 border-t border-slate-100 dark:border-white/5">
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="btn-secondary text-xs py-1.5 px-3 flex-1 justify-center"
              >
                <Github size={13} /> Source
              </a>
            )}
            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="btn-primary text-xs py-1.5 px-3 flex-1 justify-center"
              >
                <ExternalLink size={13} /> Live Demo
              </a>
            )}
          </div>
        )}
      </div>
    </motion.article>
  );
}
