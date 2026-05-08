import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { labelize } from '../lib/api';

const PROFICIENCY_COLORS = {
  beginner: 'from-slate-400 to-slate-500',
  intermediate: 'from-blue-400 to-cyan-400',
  advanced: 'from-[#00d4aa] to-cyan-400',
  expert: 'from-[#00d4aa] to-emerald-400',
};

export function SkillBar({ skill }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const gradient = PROFICIENCY_COLORS[skill.proficiency] || PROFICIENCY_COLORS.intermediate;

  return (
    <div ref={ref} className="card p-4 hover:border-[#00d4aa]/40 transition-colors group">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {skill.icon && <span className="text-lg">{skill.icon}</span>}
          <span className="font-semibold text-slate-900 dark:text-white text-sm">{skill.name}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="badge">{labelize(skill.proficiency)}</span>
          <span className="text-xs font-bold text-[#00d4aa]">{skill.percentage}%</span>
        </div>
      </div>
      <div className="h-1.5 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={inView ? { width: `${skill.percentage}%` } : {}}
          transition={{ duration: 1.2, ease: 'easeOut', delay: 0.1 }}
          className={`h-full rounded-full bg-gradient-to-r ${gradient}`}
        />
      </div>
    </div>
  );
}
