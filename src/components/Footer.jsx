import { Link } from 'react-router-dom';
import { Heart, Globe, MessageCircle } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-zinc-800/50 bg-zinc-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Link to="/" className="text-xl font-bold gradient-text">PromptShare</Link>
            <p className="mt-3 text-sm text-zinc-500 max-w-md leading-relaxed">
              A community-driven platform for discovering and sharing the best AI prompts. 
              Craft, share, and explore prompts that unlock the full potential of AI.
            </p>
            <div className="flex items-center gap-3 mt-4">
              <a href="#" className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-500 hover:text-blue-400 hover:border-blue-500/30 transition-all">
                <Globe size={18} />
              </a>
              <a href="#" className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-500 hover:text-blue-400 hover:border-blue-500/30 transition-all">
                <MessageCircle size={18} />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-300 mb-4">Platform</h3>
            <ul className="space-y-2.5">
              {['Home', 'Dashboard', 'Trending', 'Categories'].map((item) => (
                <li key={item}>
                  <Link to={item === 'Home' ? '/' : `/${item.toLowerCase()}`} className="text-sm text-zinc-500 hover:text-blue-400 transition-all">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-300 mb-4">Support</h3>
            <ul className="space-y-2.5">
              {['FAQ', 'Contact', 'Privacy', 'Terms'].map((item) => (
                <li key={item}>
                  <a href="#" className="text-sm text-zinc-500 hover:text-blue-400 transition-all">{item}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-zinc-800/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-zinc-600">
            &copy; {new Date().getFullYear()} PromptShare. All rights reserved.
          </p>
          <p className="text-sm text-zinc-600 flex items-center gap-1">
            Made with <Heart size={14} className="text-red-500 fill-red-500" /> by the community
          </p>
        </div>
      </div>
    </footer>
  );
}
