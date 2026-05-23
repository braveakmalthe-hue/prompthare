import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { motion } from 'framer-motion';

export default function NotFound() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-indigo-500/5 to-purple-500/5 pointer-events-none" />
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative text-center"
      >
        <div className="text-8xl sm:text-9xl font-extrabold gradient-text mb-4">404</div>
        <h1 className="text-2xl sm:text-3xl font-bold text-zinc-100 mb-3">Page Not Found</h1>
        <p className="text-zinc-500 mb-8 max-w-md mx-auto">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link
          to="/"
          className="gradient-btn inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold"
        >
          <Home size={18} /> Back to Home
        </Link>
      </motion.div>
    </div>
  );
}
