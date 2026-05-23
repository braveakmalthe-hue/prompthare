import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePrompts } from '../hooks/usePrompts';
import SearchBar from '../components/SearchBar';
import PromptCard from '../components/PromptCard';
import EmptyState from '../components/EmptyState';
import { SkeletonGrid } from '../components/SkeletonCard';
import { motion } from 'framer-motion';
import {
  Sparkles, ArrowRight, TrendingUp, Grid, Zap, Star, ChevronRight,
  Flame, Hash, Trophy, Layers, BarChart3,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_DESCRIPTIONS } from '../utils/helpers';

export default function Home() {
  const { currentUser } = useAuth();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const { prompts, loading } = usePrompts(category, search, 50);

  const trending = prompts.slice(0, 6);
  const featuredCategories = CATEGORIES.slice(0, 6);

  const trendingTags = useMemo(() => {
    const tagCount = {};
    prompts.forEach((p) => {
      (p.tags || []).forEach((t) => {
        tagCount[t] = (tagCount[t] || 0) + 1;
      });
    });
    return Object.entries(tagCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([tag]) => tag);
  }, [prompts]);

  const leaderboard = useMemo(() => {
    return [...prompts]
      .sort((a, b) => (b.likes || 0) - (a.likes || 0))
      .slice(0, 5);
  }, [prompts]);

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-indigo-500/5 to-purple-500/5" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-12 md:pt-28 md:pb-16">
          <div className="text-center max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 mb-6 text-sm font-medium text-blue-400">
                <Sparkles size={16} />
                Discover the best AI prompts
              </div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6"
            >
              <span className="gradient-text">Share, Discover</span>
              <br />
              <span className="text-zinc-100">and Master AI Prompts</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg md:text-xl text-zinc-500 mb-8 max-w-2xl mx-auto"
            >
              Join a community of creators sharing the best prompts for ChatGPT, DALL-E, Midjourney, and more.
              Unlock the full potential of AI.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="max-w-xl mx-auto mb-8"
            >
              <div className="glass-card rounded-xl p-1.5">
                <SearchBar onSearch={setSearch} placeholder="Search thousands of prompts..." />
              </div>
            </motion.div>

            {/* Trending Tags */}
            {trendingTags.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="flex flex-wrap items-center justify-center gap-2"
              >
                <span className="text-xs text-zinc-500 flex items-center gap-1 mr-1">
                  <Flame size={12} className="text-orange-400" /> Trending:
                </span>
                {trendingTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setSearch(tag)}
                    className="text-xs px-3 py-1 rounded-full bg-zinc-800/80 border border-zinc-700/50 text-zinc-400 hover:bg-blue-500/10 hover:text-blue-400 hover:border-blue-500/30 transition-all"
                  >
                    #{tag}
                  </button>
                ))}
              </motion.div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8"
            >
              <Link
                to={currentUser ? '/create' : '/register'}
                className="gradient-btn px-8 py-3.5 rounded-xl text-base flex items-center gap-2 font-semibold"
              >
                <Zap size={20} />
                {currentUser ? 'Share a Prompt' : 'Get Started'}
              </Link>
              <Link
                to="/dashboard"
                className="px-8 py-3.5 rounded-xl text-base font-medium bg-zinc-900 border border-zinc-800 text-zinc-300 hover:bg-zinc-800 hover:border-zinc-700 transition-all flex items-center gap-2"
              >
                <Grid size={20} />
                Browse Prompts
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3-Column Layout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-zinc-100 flex items-center gap-2">
            <TrendingUp size={24} className="text-blue-500" />
            {category ? `${category} Prompts` : 'Trending Prompts'}
          </h2>
          <Link
            to="/dashboard"
            className="text-sm text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1 transition-all"
          >
            View All <ChevronRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Sidebar - Categories */}
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-20 space-y-1 p-4 rounded-xl bg-zinc-900/50 border border-zinc-800/50">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-3 px-2">
                <Layers size={14} /> Categories
              </div>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(category === cat ? '' : cat)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    category === cat
                      ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 border border-transparent'
                  }`}
                >
                  {cat}
                </button>
              ))}
              <button
                onClick={() => setCategory('')}
                className="w-full text-left px-3 py-2 rounded-lg text-sm text-zinc-600 hover:text-zinc-400 hover:bg-zinc-800 transition-all mt-1"
              >
                Clear filter
              </button>
            </div>
          </aside>

          {/* Center - Prompt Cards */}
          <div className="lg:col-span-6">
            {loading ? (
              <SkeletonGrid count={6} />
            ) : trending.length === 0 ? (
              <EmptyState
                icon="prompts"
                title="No prompts yet"
                description="Be the first to share a prompt with the community!"
                action="Create Prompt"
                actionLink={currentUser ? '/create' : '/register'}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {trending.map((prompt) => (
                  <PromptCard key={prompt.id} prompt={prompt} />
                ))}
              </div>
            )}
          </div>

          {/* Right Sidebar - Leaderboard */}
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-20 p-4 rounded-xl bg-zinc-900/50 border border-zinc-800/50">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-4 px-2">
                <Trophy size={14} /> Top Prompts
              </div>
              {leaderboard.length === 0 ? (
                <p className="text-xs text-zinc-600 px-2">No prompts yet</p>
              ) : (
                <div className="space-y-2">
                  {leaderboard.map((p, i) => (
                    <Link
                      key={p.id}
                      to={`/prompt/${p.id}`}
                      className="flex items-start gap-3 px-3 py-2.5 rounded-lg hover:bg-zinc-800 transition-all group"
                    >
                      <span className={`text-xs font-bold w-5 h-5 rounded flex items-center justify-center shrink-0 mt-0.5 ${
                        i === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                        i === 1 ? 'bg-zinc-400/20 text-zinc-400' :
                        i === 2 ? 'bg-amber-600/20 text-amber-500' :
                        'bg-zinc-800 text-zinc-600'
                      }`}>
                        {i + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-zinc-300 group-hover:text-blue-400 transition-colors truncate">
                          {p.title}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-zinc-600">{p.authorName}</span>
                          <span className="text-xs text-zinc-700">&middot;</span>
                          <span className="text-xs text-zinc-600 flex items-center gap-1">
                            <BarChart3 size={10} /> {p.likes || 0}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-purple-500/10" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-zinc-100 mb-4">
              Ready to Share Your <span className="gradient-text">Best Prompts</span>?
            </h2>
            <p className="text-lg text-zinc-500 mb-8 max-w-xl mx-auto">
              Join thousands of creators and help build the largest collection of AI prompts.
            </p>
            <Link
              to={currentUser ? '/create' : '/register'}
              className="gradient-btn inline-flex items-center gap-2 px-8 py-3.5 rounded-xl text-base font-semibold"
            >
              <Sparkles size={20} />
              {currentUser ? 'Create Prompt' : 'Join PromptShare'}
              <ArrowRight size={20} />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
