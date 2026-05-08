import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

export function Timeline({ items }) {
  if (!items?.length) return null;
  return (
    <div className="relative">
      {/* Vertical line */}
      <div className="absolute left-4 top-4 bottom-4 w-px bg-gradient-to-b from-[#00d4aa] via-[#00d4aa]/30 to-transparent" />
      <div className="flex flex-col gap-6">
        {items.map((item, i) => (
          <TimelineItem key={item.id} item={item} index={i} />
        ))}
      </div>
    </div>
  );
}

function TimelineItem({ item, index }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });

  const title = item.degree || item.role || item.title || '';
  const org = item.institution_name || item.company_name || '';
  const period = item.start_year
    ? `${item.start_year} – ${item.end_year || 'Present'}`
    : item.start_date
    ? `${new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short' }).format(new Date(item.start_date))} – ${item.end_date ? new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short' }).format(new Date(item.end_date)) : 'Present'}`
    : '';
  const sub = item.department || item.location || '';
  const score = item.score || '';
  const skills = item.skills_used || '';
  const body = item.description || '';

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: -20 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="relative pl-12"
    >
      {/* Dot */}
      <div className="absolute left-0 top-1 w-8 h-8 rounded-full bg-[#00d4aa]/10 border-2 border-[#00d4aa] flex items-center justify-center">
        <div className="w-2 h-2 rounded-full bg-[#00d4aa]" />
      </div>

      <div className="card p-5 hover:border-[#00d4aa]/40 transition-colors">
        <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white">{title}</h3>
            <p className="text-[#00d4aa] font-semibold text-sm">{org}</p>
          </div>
          <div className="text-right">
            {period && (
              <span className="badge text-xs">{period}</span>
            )}
            {score && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Score: {score}</p>
            )}
          </div>
        </div>
        {sub && <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">{sub}</p>}
        {body && <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{body}</p>}
        {skills && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {skills.split(',').map((s) => s.trim()).filter(Boolean).map((s) => (
              <span key={s} className="badge text-xs">{s}</span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
