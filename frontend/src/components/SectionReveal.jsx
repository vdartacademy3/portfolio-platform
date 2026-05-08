import { motion } from 'framer-motion';
import { useInView } from 'framer-motion';
import { useRef } from 'react';

export function SectionReveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: [0.21, 0.47, 0.32, 0.98] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeading({ eyebrow, title, subtitle, center = false, id }) {
  return (
    <SectionReveal id={id}>
      <div id={id} className={`mb-10 scroll-mt-24 ${center ? 'text-center' : ''}`}>
        <p className="section-eyebrow">{eyebrow}</p>
        <h2 className="section-title">{title}</h2>
        {subtitle && <p className="mt-3 text-lg max-w-2xl" style={{ color: 'var(--text-muted)' }}>{subtitle}</p>}
      </div>
    </SectionReveal>
  );
}
