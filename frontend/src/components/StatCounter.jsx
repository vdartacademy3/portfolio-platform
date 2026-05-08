import { useInView } from 'framer-motion';
import { useRef } from 'react';
import { useCounter } from '../hooks/useCounter';

export function StatCounter({ value, label, suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const count = useCounter(value, 1500, inView);

  return (
    <div ref={ref} className="text-center">
      <div className="text-3xl sm:text-4xl font-black tabular-nums" style={{ color: 'var(--text)' }}>
        {count}{suffix}
      </div>
      <div className="text-sm mt-1 font-medium" style={{ color: 'var(--text-muted)' }}>{label}</div>
    </div>
  );
}
