import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Sparkles, Hash, Type, AlignLeft, Eye, ArrowLeft } from 'lucide-react';
import { CATEGORIES } from '../utils/helpers';

export default function CreatePrompt() {
  const { currentUser, userProfile } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    prompt: '',
    category: '',
    tags: '',
  });
  const [loading, setLoading] = useState(false);

  const wordCount = form.prompt ? form.prompt.trim().split(/\s+/).filter(Boolean).length : 0;
  const charCount = form.prompt.length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.prompt || !form.category) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const tags = form.tags
        ? form.tags.split(',').map((t) => t.trim()).filter(Boolean)
        : [];

      const docRef = await addDoc(collection(db, 'prompts'), {
        title: form.title,
        prompt: form.prompt,
        category: form.category,
        tags,
        likes: 0,
        likedBy: [],
        savedBy: [],
        authorId: currentUser.uid,
        authorName: userProfile?.name || currentUser.displayName || 'Anonymous',
        createdAt: serverTimestamp(),
      });

      toast.success('Prompt created successfully!');
      navigate(`/prompt/${docRef.id}`);
    } catch {
      toast.error('Failed to create prompt');
    } finally {
      setLoading(false);
    }
  };

  const categoryColor = (cat) => {
    const colors = {
      'ChatGPT': 'from-green-400 to-emerald-500',
      'DALL-E': 'from-pink-400 to-rose-500',
      'Midjourney': 'from-blue-400 to-indigo-500',
      'Writing': 'from-yellow-400 to-orange-500',
      'Coding': 'from-cyan-400 to-blue-500',
      'Marketing': 'from-purple-400 to-violet-500',
      'Education': 'from-teal-400 to-cyan-500',
      'Business': 'from-orange-400 to-red-500',
      'Other': 'from-gray-400 to-gray-500',
    };
    return colors[cat] || 'from-blue-400 to-indigo-500';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-3 mb-8">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800 transition-all"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Sparkles size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-zinc-100">Create Prompt</h1>
            <p className="text-sm text-zinc-500">Share your best AI prompt with the community</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Form */}
            <div className="lg:col-span-7 space-y-5">
              <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-6 space-y-5">
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-1.5 flex items-center gap-1.5">
                    <Type size={14} /> Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-200 text-sm placeholder-zinc-600 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all"
                    placeholder="e.g., Ultimate Code Reviewer"
                    maxLength={100}
                  />
                  <p className="text-xs text-zinc-700 mt-1 text-right">{form.title.length}/100</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-1.5 flex items-center gap-1.5">
                    <AlignLeft size={14} /> Prompt <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={12}
                    value={form.prompt}
                    onChange={(e) => setForm({ ...form, prompt: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-200 text-sm placeholder-zinc-600 resize-none font-mono focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all"
                    placeholder="Paste or write your prompt here..."
                    maxLength={5000}
                  />
                  <div className="flex items-center justify-between mt-1.5">
                    <p className="text-xs text-zinc-700">
                      <span className="text-zinc-500 font-medium">{wordCount}</span> {wordCount === 1 ? 'word' : 'words'}
                    </p>
                    <p className="text-xs text-zinc-700">
                      <span className={`font-medium ${charCount > 4500 ? 'text-yellow-400' : 'text-zinc-500'}`}>{charCount}</span>/5000
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-200 text-sm focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all"
                  >
                    <option value="" className="text-zinc-600">Select a category</option>
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-1.5 flex items-center gap-1.5">
                    <Hash size={14} /> Tags <span className="text-zinc-600 font-normal">(comma separated)</span>
                  </label>
                  <input
                    type="text"
                    value={form.tags}
                    onChange={(e) => setForm({ ...form, tags: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-200 text-sm placeholder-zinc-600 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all"
                    placeholder="coding, javascript, review"
                  />
                  {form.tags && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {form.tags.split(',').map((t, i) => {
                        const tag = t.trim();
                        if (!tag) return null;
                        return (
                          <span key={i} className="text-xs px-2 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-400">
                            #{tag}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Live Preview */}
            <div className="lg:col-span-5">
              <div className="sticky top-20">
                <div className="flex items-center gap-2 mb-4">
                  <Eye size={16} className="text-blue-400" />
                  <span className="text-sm font-semibold text-zinc-300">Live Preview</span>
                </div>

                <div className="bg-zinc-900/80 border border-zinc-800/60 rounded-xl p-5">
                  {form.category && (
                    <span className={`inline-flex text-xs font-semibold px-2.5 py-1 rounded-md bg-gradient-to-r ${categoryColor(form.category)} text-white mb-3`}>
                      {form.category}
                    </span>
                  )}
                  <h3 className={`text-base font-semibold text-zinc-100 mb-2 ${!form.title ? 'text-zinc-700' : ''}`}>
                    {form.title || 'Your title will appear here'}
                  </h3>
                  <p className={`text-sm leading-relaxed mb-4 font-mono ${form.prompt ? 'text-zinc-400' : 'text-zinc-700'}`}>
                    {form.prompt || 'Start typing your prompt to see a live preview...'}
                  </p>
                  {form.tags && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {form.tags.split(',').map((t, i) => {
                        const tag = t.trim();
                        if (!tag) return null;
                        return (
                          <span key={i} className="text-xs px-2 py-0.5 rounded-md bg-zinc-800 border border-zinc-700/50 text-zinc-500">
                            #{tag}
                          </span>
                        );
                      })}
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-3 border-t border-zinc-800/50 text-xs text-zinc-700">
                    <span>{userProfile?.name || 'You'}</span>
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1"><Sparkles size={11} /> {wordCount} words</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 mt-6">
                  <button
                    type="submit"
                    disabled={loading}
                    className="gradient-btn flex-1 px-6 py-3 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-70 transition-all"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <><Sparkles size={18} /> Publish Prompt</>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="px-6 py-3 rounded-lg text-sm font-medium text-zinc-400 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:text-zinc-200 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
