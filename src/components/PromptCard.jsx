import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Bookmark, Clock, User, Copy, Check, Share2, ArrowUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { doc, updateDoc, arrayUnion, arrayRemove, increment } from 'firebase/firestore';
import { db } from '../firebase/config';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

export default function PromptCard({ prompt, onUpdate, saved }) {
  const { currentUser } = useAuth();
  const [liked, setLiked] = useState(prompt.likedBy?.includes(currentUser?.uid));
  const [isSaved, setIsSaved] = useState(saved ?? prompt.savedBy?.includes(currentUser?.uid));
  const [likesCount, setLikesCount] = useState(prompt.likes || 0);
  const [copiedId, setCopiedId] = useState(null);

  const handleLike = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      toast.error('Login to like prompts');
      return;
    }
    const ref = doc(db, 'prompts', prompt.id);
    if (liked) {
      await updateDoc(ref, {
        likes: increment(-1),
        likedBy: arrayRemove(currentUser.uid),
      });
      setLiked(false);
      setLikesCount((c) => c - 1);
    } else {
      await updateDoc(ref, {
        likes: increment(1),
        likedBy: arrayUnion(currentUser.uid),
      });
      setLiked(true);
      setLikesCount((c) => c + 1);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      toast.error('Login to save prompts');
      return;
    }
    const ref = doc(db, 'prompts', prompt.id);
    try {
      if (isSaved) {
        await updateDoc(ref, {
          savedBy: arrayRemove(currentUser.uid),
        });
        setIsSaved(false);
        toast.success('Removed from saved');
      } else {
        await updateDoc(ref, {
          savedBy: arrayUnion(currentUser.uid),
        });
        setIsSaved(true);
        toast.success('Prompt saved!');
      }
      if (onUpdate) onUpdate();
    } catch {
      // handled
    }
  };

  const handleCopy = async (e) => {
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(prompt.prompt);
      setCopiedId(prompt.id);
      toast.success('Copied to clipboard!');
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // handled
    }
  };

  const handleShare = async (e) => {
    e.preventDefault();
    const url = `${window.location.origin}/prompt/${prompt.id}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: prompt.title,
          text: prompt.prompt,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success('Link copied to clipboard!');
      }
    } catch {
      // handled
    }
  };

  const timeAgo = (date) => {
    if (!date) return '';
    const now = new Date();
    const d = date?.toDate ? date.toDate() : new Date(date);
    const diff = now - d;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days}d ago`;
    return d.toLocaleDateString();
  };

  const getCategoryColor = (cat) => {
    const colors = {
      'ChatGPT': 'from-green-400 to-emerald-500',
      'DALL-E': 'from-pink-400 to-rose-500',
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
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Link
        to={`/prompt/${prompt.id}`}
        className="group block bg-zinc-900/80 border border-zinc-800/60 rounded-xl p-5 hover:border-blue-500/30 hover:shadow-lg hover:shadow-blue-500/5 transition-all duration-300"
      >
        <div className="flex items-start justify-between mb-3">
          <span className={`inline-flex text-xs font-semibold px-2.5 py-1 rounded-md bg-gradient-to-r ${getCategoryColor(prompt.category)} text-white`}>
            {prompt.category}
          </span>
          <div className="flex items-center gap-1">
            <button onClick={handleCopy} className={`p-1.5 rounded-lg transition-all ${copiedId === prompt.id ? 'text-green-400 bg-green-500/10 border border-green-500/20' : 'text-zinc-500 hover:text-green-400 hover:bg-green-500/10 border border-transparent hover:border-green-500/20'}`}>
              {copiedId === prompt.id ? <Check size={15} /> : <Copy size={15} />}
            </button>
          </div>
        </div>

        <h3 className="text-base font-semibold text-zinc-100 group-hover:text-blue-400 transition-colors mb-2 line-clamp-1">
          {prompt.title}
        </h3>

        <p className="text-sm text-zinc-500 line-clamp-2 mb-4 leading-relaxed font-mono">
          {prompt.prompt}
        </p>

        {prompt.tags && prompt.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {prompt.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="text-xs px-2 py-0.5 rounded-md bg-zinc-800 border border-zinc-700/50 text-zinc-500">
                #{tag}
              </span>
            ))}
            {prompt.tags.length > 3 && (
              <span className="text-xs px-2 py-0.5 rounded-md bg-zinc-800 border border-zinc-700/50 text-zinc-500">
                +{prompt.tags.length - 3}
              </span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-zinc-800/50">
          <div className="flex items-center gap-2 text-xs text-zinc-600">
            <User size={12} />
            <span className="truncate max-w-[100px]">{prompt.authorName}</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-zinc-600">
            <button
              onClick={handleLike}
              className={`flex items-center gap-1 transition-all ${
                liked ? 'text-red-400' : 'hover:text-red-400'
              }`}
            >
              <ArrowUp size={14} className={liked ? 'fill-red-400' : ''} />
              <span className={liked ? 'text-red-400 font-medium' : ''}>{likesCount}</span>
            </button>
            <span className="flex items-center gap-1">
              <Clock size={12} /> {timeAgo(prompt.createdAt)}
            </span>
            <button onClick={handleSave} className={`transition-all ${isSaved ? 'text-blue-400' : 'hover:text-blue-400'}`}>
              <Bookmark size={12} className={isSaved ? 'fill-blue-400' : ''} />
            </button>
            <button onClick={handleShare} className="hover:text-blue-400 transition-all">
              <Share2 size={12} />
            </button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
