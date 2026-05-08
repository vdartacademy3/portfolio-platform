import { motion } from 'framer-motion';
import { Award, ExternalLink, Download, Trophy, Calendar } from 'lucide-react';
import { mediaUrl, formatDate } from '../lib/api';

export function CertificationCard({ cert, index = 0 }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      whileHover={{ y: -3 }}
      className="card p-5 flex flex-col gap-3 hover:border-[#00d4aa]/40 transition-colors"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#00d4aa]/10 flex items-center justify-center shrink-0">
          <Award size={20} className="text-[#00d4aa]" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-slate-900 dark:text-white text-sm leading-snug">{cert.name}</h3>
          <p className="text-[#00d4aa] text-xs font-semibold mt-0.5">{cert.issuing_organization}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <Calendar size={12} />
        <span>{formatDate(cert.issue_date)}</span>
        {cert.expiry_date && <span>– {formatDate(cert.expiry_date)}</span>}
      </div>

      {cert.credential_id && (
        <p className="text-xs text-slate-400 dark:text-slate-500 font-mono">
          ID: {cert.credential_id}
        </p>
      )}

      {(cert.credential_url || cert.certificate_file) && (
        <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-white/5">
          {cert.credential_url && (
            <a href={cert.credential_url} target="_blank" rel="noreferrer" className="btn-secondary text-xs py-1.5 px-3 flex-1 justify-center">
              <ExternalLink size={12} /> Verify
            </a>
          )}
          {cert.certificate_file && (
            <a href={mediaUrl(cert.certificate_file)} target="_blank" rel="noreferrer" className="btn-ghost text-xs py-1.5 px-3 flex-1 justify-center">
              <Download size={12} /> Download
            </a>
          )}
        </div>
      )}
    </motion.article>
  );
}

export function AchievementCard({ item, index = 0, onImageClick }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      whileHover={{ y: -3 }}
      className="card overflow-hidden hover:border-[#00d4aa]/40 transition-colors"
    >
      {item.image && (
        <div
          className={`aspect-video overflow-hidden ${onImageClick ? 'cursor-zoom-in' : ''}`}
          onClick={onImageClick}
        >
          <img src={mediaUrl(item.image)} alt={item.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
        </div>
      )}
      <div className="p-5 flex flex-col gap-2">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0">
            <Trophy size={18} className="text-amber-500" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">{item.title}</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{formatDate(item.date)}</p>
          </div>
        </div>
        {item.description && (
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{item.description}</p>
        )}
      </div>
    </motion.article>
  );
}
