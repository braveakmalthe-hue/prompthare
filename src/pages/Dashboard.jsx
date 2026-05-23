import { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePrompts } from '../hooks/usePrompts';
import SearchBar from '../components/SearchBar';
import PromptCard from '../components/PromptCard';
import EmptyState from '../components/EmptyState';
import { SkeletonGrid } from '../components/SkeletonCard';
import { motion } from 'framer-motion';
import { Grid, Plus, SlidersHorizontal, X, ArrowUpDown } from 'lucide-react';
import { CATEGORIES } from '../utils/helpers';

export default function Dashboard() {
  const { currentUser } = useAuth();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);

  const handleSearch = useCallback((val) => setSearch(val), []);

  const { prompts, loading } = usePrompts(category, search, 30);

  const sortedPrompts = [...prompts].sort((a, b) => {
    if (sortBy === 'likes') return (b.likes || 0) - (a.likes || 0);
    const dateA = a.createdAt?.toDate?.() || new Date(0);
    const dateB = b.createdAt?.toDate?.() || new Date(0);
    return sortBy === 'oldest' ? dateA - dateB : dateB - dateA;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-zinc-100 flex items-center gap-2">
            <Grid size={28} className="text-blue-500" />
            Explore Prompts
          </h1>
          <p className="text-sm text-zinc-500 mt-1">Discover and get inspired by the community</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="p-3 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-blue-400 hover:border-blue-500/30 transition-all"
          >
            <SlidersHorizontal size={18} />
          </button>
          {currentUser && (
            <Link to="/create" className="gradient-btn px-5 py-3 rounded-lg text-sm flex items-center gap-2 font-semibold">
              <Plus size={18} />
              New Prompt
            </Link>
          )}
        </div>
      </div>

      <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-4 mb-8">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <SearchBar onSearch={handleSearch} />
          </div>
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full sm:w-auto px-4 py-3 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-300 text-sm appearance-none cursor-pointer pr-10 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="likes">Most Liked</option>
            </select>
            <ArrowUpDown size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-600 pointer-events-none" />
          </div>
        </div>

        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-4 pt-4 border-t border-zinc-800"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-zinc-300">Filter by Category</span>
              {category && (
                <button onClick={() => setCategory('')} className="text-xs text-blue-400 flex items-center gap-1 hover:underline">
                  <X size={14} /> Clear
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(category === cat ? '' : cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    category === cat
                      ? 'bg-blue-500 text-white'
                      : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {loading ? (
        <SkeletonGrid count={6} />
      ) : sortedPrompts.length === 0 ? (
        <EmptyState
          icon="prompts"
          title="No prompts found"
          description={search || category ? 'Try adjusting your search or filters' : 'No prompts yet. Be the first to share one!'}
          action={!search && !category ? 'Create Prompt' : undefined}
          actionLink={!search && !category ? (currentUser ? '/create' : '/register') : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedPrompts.map((prompt) => (
            <PromptCard key={prompt.id} prompt={prompt} />
          ))}
        </div>
      )}
    </div>
  );
}
