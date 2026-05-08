import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, ArrowLeft } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[#0d1117] via-[#0d1f1a] to-[#0d1117]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,212,170,0.07),transparent_70%)]" />

      <div className="relative z-10 text-center px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center gap-6"
        >
          {/* Animated 404 */}
          <div className="relative">
            <motion.p
              animate={{ opacity: [0.05, 0.12, 0.05] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="text-[180px] sm:text-[240px] font-black text-white leading-none select-none"
            >
              404
            </motion.p>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-[#00d4aa]/10 border border-[#00d4aa]/20 flex items-center justify-center mx-auto mb-3">
                  <span className="text-3xl">🔍</span>
                </div>
                <p className="text-white font-bold text-xl">Page not found</p>
              </div>
            </div>
          </div>

          <p className="text-slate-400 text-lg max-w-md">
            The page you're looking for doesn't exist or has been moved.
          </p>

          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/" className="btn-primary px-6 py-3">
              <Home size={16} /> Go Home
            </Link>
            <button onClick={() => window.history.back()} className="btn-secondary px-6 py-3 border-white/20 text-white hover:border-[#00d4aa] hover:text-[#00d4aa]">
              <ArrowLeft size={16} /> Go Back
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
