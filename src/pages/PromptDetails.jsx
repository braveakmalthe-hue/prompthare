import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { doc, getDoc, deleteDoc, updateDoc, arrayUnion, arrayRemove, increment, collection, addDoc, serverTimestamp, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/config';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import {
  Heart, Bookmark, User, Edit3, Trash2, ArrowLeft,
  Copy, Check, Calendar, Share2, MessageSquareText, Tag,
  MessageCircle, Repeat2, Monitor, Code2, Sparkles,
} from 'lucide-react';
import CategoryBadge from '../components/CategoryBadge';
import Modal from '../components/Modal';
import { SnippetSkeleton } from '../components/SkeletonCard';
import { timeAgo } from '../utils/helpers';

function highlightPlaceholders(text) {
  if (!text) return text;
  const parts = text.split(/(\[.*?\])/g);
  return parts.map((part, i) => {
    if (part.startsWith('[') && part.endsWith(']')) {
      return (
        <span key={i} className="text-blue-400 font-semibold bg-blue-500/10 px-1 rounded">
          {part}
        </span>
      );
    }
    return part;
  });
}

export default function PromptDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, userProfile } = useAuth();
  const [prompt, setPrompt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [showDelete, setShowDelete] = useState(false);
  const [copied, setCopied] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');

  useEffect(() => {
    const unsub = async () => {
      try {
        const docRef = doc(db, 'prompts', id);
        const snap = await getDoc(docRef);
        if (!snap.exists()) {
          toast.error('Prompt not found');
          navigate('/dashboard');
          return;
        }
        const data = { id: snap.id, ...snap.data() };
        setPrompt(data);
        setLiked(data.likedBy?.includes(currentUser?.uid));
        setSaved(data.savedBy?.includes(currentUser?.uid));
        setLikesCount(data.likes || 0);
      } catch {
      toast.error('Error loading prompt');
    }
      finally { setLoading(false); }
    };
    unsub();
  }, [id, currentUser, navigate]);

  useEffect(() => {
    const q = query(collection(db, 'prompts', id, 'comments'), orderBy('createdAt', 'asc'));
    const unsub = onSnapshot(q, (snap) => {
      setComments(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, [id]);

  const handleLike = async () => {
    if (!currentUser) { toast.error('Login to like'); return; }
    const ref = doc(db, 'prompts', id);
    if (liked) {
      await updateDoc(ref, { likes: increment(-1), likedBy: arrayRemove(currentUser.uid) });
      setLiked(false); setLikesCount((c) => c - 1);
    } else {
      await updateDoc(ref, { likes: increment(1), likedBy: arrayUnion(currentUser.uid) });
      setLiked(true); setLikesCount((c) => c + 1);
    }
  };

  const handleSave = async () => {
    if (!currentUser) { toast.error('Login to save'); return; }
    const ref = doc(db, 'prompts', id);
    if (saved) {
      await updateDoc(ref, { savedBy: arrayRemove(currentUser.uid) });
      setSaved(false); toast.success('Removed from saved');
    } else {
      await updateDoc(ref, { savedBy: arrayUnion(currentUser.uid) });
      setSaved(true); toast.success('Saved!');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteDoc(doc(db, 'prompts', id));
      toast.success('Prompt deleted');
      navigate('/dashboard');
    } catch { toast.error('Failed to delete'); }
  };

  const copyPrompt = () => {
    navigator.clipboard.writeText(prompt.prompt);
    setCopied(true);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/prompt/${id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: prompt.title, text: prompt.prompt, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success('Link copied to clipboard!');
      }
    } catch {
      // handled
    }
  };

  const handleAddComment = async () => {
    if (!currentUser) { toast.error('Login to comment'); return; }
    if (!commentText.trim()) { toast.error('Write something first'); return; }
    try {
      await addDoc(collection(db, 'prompts', id, 'comments'), {
        text: commentText.trim(),
        author: userProfile?.name || currentUser.displayName || 'Anonymous',
        authorId: currentUser.uid,
        createdAt: serverTimestamp(),
      });
      setCommentText('');
      toast.success('Comment added!');
    } catch {
      toast.error('Failed to add comment');
    }
  };

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <SnippetSkeleton />
    </div>
  );
  if (!prompt) return null;

  const isOwner = currentUser?.uid === prompt.authorId;
  const wordCount = prompt.prompt ? prompt.prompt.trim().split(/\s+/).filter(Boolean).length : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <button
        onClick={() => navigate(-1)}
        className="group flex items-center gap-2 text-sm text-zinc-500 hover:text-blue-400 mb-6 transition-all"
      >
        <div className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 group-hover:bg-blue-500/10 group-hover:border-blue-500/30 transition-all">
          <ArrowLeft size={14} />
        </div>
        <span className="font-medium">Back</span>
      </button>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        {/* Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* LEFT: Prompt Content */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div className="flex-1 min-w-0 space-y-3">
                  <CategoryBadge category={prompt.category} size="md" />
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-100 break-words leading-tight">
                    {prompt.title}
                  </h1>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-zinc-500 mb-6 pb-6 border-b border-zinc-800/50">
                <Link
                  to={`/profile/${prompt.authorId}`}
                  className="flex items-center gap-2 hover:text-blue-400 transition-all group"
                >
                  <div className="p-1 rounded-lg bg-zinc-800 group-hover:bg-blue-500/10 transition-all">
                    <User size={13} />
                  </div>
                  <span className="font-medium">{prompt.authorName}</span>
                </Link>
                <span className="flex items-center gap-2">
                  <div className="p-1 rounded-lg bg-zinc-800">
                    <Calendar size={13} />
                  </div>
                  {timeAgo(prompt.createdAt)}
                </span>
                <span className="flex items-center gap-2">
                  <div className={`p-1 rounded-lg transition-all ${liked ? 'bg-red-500/10' : 'bg-zinc-800'}`}>
                    <Heart size={13} className={liked ? 'text-red-400' : ''} />
                  </div>
                  <span className={liked ? 'text-red-400 font-medium' : ''}>{likesCount}</span>
                </span>
                <span className="flex items-center gap-2">
                  <div className="p-1 rounded-lg bg-zinc-800">
                    <MessageSquareText size={13} />
                  </div>
                  {wordCount} {wordCount === 1 ? 'word' : 'words'}
                </span>
              </div>

              {prompt.tags?.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {prompt.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-full bg-zinc-800/50 border border-zinc-700/50 text-zinc-400 hover:bg-blue-500/10 hover:text-blue-400 hover:border-blue-500/30 transition-all"
                    >
                      <Tag size={10} />
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Monospace Prompt Box */}
              <div className="relative">
                <div className="flex items-center gap-2 px-4 py-2 rounded-t-lg bg-zinc-950 border border-zinc-800 border-b-0 text-xs text-zinc-500">
                  <Code2 size={14} className="text-blue-400" />
                  <span className="font-semibold text-zinc-400">prompt.txt</span>
                  <span className="ml-auto">{wordCount} words</span>
                </div>
                <div className="p-5 sm:p-6 rounded-b-lg bg-zinc-950/80 border border-zinc-800 font-mono text-sm sm:text-base text-zinc-300 leading-relaxed whitespace-pre-wrap overflow-x-auto code-scroll">
                  {highlightPlaceholders(prompt.prompt)}
                </div>
                <button
                  onClick={copyPrompt}
                  className="absolute top-10 right-3 p-2.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-500 hover:text-blue-400 hover:border-blue-500/40 hover:bg-blue-500/10 transition-all duration-200"
                >
                  {copied ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
                </button>
              </div>
            </div>

            {/* Actions Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-zinc-900/60 border border-zinc-800/60 rounded-xl">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleLike}
                  className={`group flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    liked
                      ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                      : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800 border border-transparent hover:border-zinc-700'
                  }`}
                >
                  <Heart size={16} className={`transition-all ${liked ? 'fill-red-400 scale-110' : 'group-hover:scale-110'}`} />
                  {liked ? 'Liked' : 'Like'}
                </button>
                <button
                  onClick={handleSave}
                  className={`group flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    saved
                      ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                      : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800 border border-transparent hover:border-zinc-700'
                  }`}
                >
                  <Bookmark size={16} className={`transition-all ${saved ? 'fill-blue-400 scale-110' : 'group-hover:scale-110'}`} />
                  {saved ? 'Saved' : 'Save'}
                </button>
                <button
                  onClick={handleShare}
                  className="group flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800 border border-transparent hover:border-zinc-700 transition-all"
                >
                  <Share2 size={16} className="group-hover:scale-110 transition-transform" />
                  Share
                </button>
              </div>

              {isOwner && (
                <div className="flex items-center gap-2">
                  <Link
                    to={`/edit/${prompt.id}`}
                    className="group flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800 border border-transparent hover:border-zinc-700 transition-all"
                  >
                    <Edit3 size={16} className="group-hover:scale-110 transition-transform" />
                    Edit
                  </Link>
                  <button
                    onClick={() => setShowDelete(true)}
                    className="group flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all"
                  >
                    <Trash2 size={16} className="group-hover:scale-110 transition-transform" />
                    Delete
                  </button>
                </div>
              )}
            </div>

            {/* Comments Section */}
            <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-6">
                <MessageCircle size={18} className="text-blue-400" />
                <h3 className="text-base font-semibold text-zinc-200">Comments</h3>
                <span className="text-xs text-zinc-600 bg-zinc-800 px-2 py-0.5 rounded-full">{comments.length}</span>
              </div>

              <div className="flex gap-2 mb-6">
                <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-500 shrink-0 mt-1">
                  {currentUser
                    ? (userProfile?.name?.charAt(0) || currentUser.email?.charAt(0) || '?').toUpperCase()
                    : '?'}
                </div>
                <div className="flex-1 flex gap-2">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
                    placeholder={currentUser ? 'Write a comment...' : 'Login to comment'}
                    className="flex-1 px-4 py-2.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-200 text-sm placeholder-zinc-600 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all"
                  />
                  <button
                    onClick={handleAddComment}
                    disabled={!currentUser || !commentText.trim()}
                    className="px-4 py-2.5 rounded-lg text-sm font-semibold gradient-btn disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Post
                  </button>
                </div>
              </div>

              {comments.length === 0 ? (
                <div className="text-center py-6 border-t border-zinc-800/50">
                  <MessageCircle size={24} className="mx-auto text-zinc-700 mb-2" />
                  <p className="text-sm text-zinc-600">No comments yet</p>
                  <p className="text-xs text-zinc-700 mt-0.5">Be the first to share your thoughts</p>
                </div>
              ) : (
                <div className="space-y-4 pt-2">
                  {comments.map((c) => (
                    <div key={c.id} className="flex gap-3">
                      <Link to={`/profile/${c.authorId}`} className="shrink-0">
                        <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-500 hover:bg-blue-500/10 hover:text-blue-400 transition-all">
                          {c.author?.charAt(0) || '?'}
                        </div>
                      </Link>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <Link to={`/profile/${c.authorId}`} className="text-sm font-medium text-zinc-300 truncate hover:text-blue-400 transition-all">{c.author}</Link>
                          <span className="text-xs text-zinc-600 shrink-0">{timeAgo(c.createdAt)}</span>
                        </div>
                        <p className="text-sm text-zinc-400 mt-0.5">{c.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Output + Remix */}
          <div className="lg:col-span-5 space-y-6">
            {/* Output Media Container */}
            <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl overflow-hidden sticky top-20">
              <div className="flex items-center gap-2 px-5 py-3 bg-zinc-950 border-b border-zinc-800">
                <Monitor size={16} className="text-blue-400" />
                <span className="text-sm font-medium text-zinc-300">Output Preview</span>
              </div>
              <div className="p-8 text-center">
                <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-zinc-800/50 border border-zinc-700/50 flex items-center justify-center">
                  <Sparkles size={32} className="text-zinc-600" />
                </div>
                <p className="text-sm text-zinc-500 font-medium">Run this prompt to see output</p>
                <p className="text-xs text-zinc-700 mt-1">Connect an AI model to generate results here</p>
                <button className="mt-5 gradient-btn px-6 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2">
                  <Sparkles size={16} />
                  Run Prompt
                </button>
              </div>
            </div>

            {/* Remix Button */}
            <Link
              to="/create"
              className="group flex items-center justify-center gap-3 px-6 py-4 rounded-xl border-2 border-dashed border-zinc-700/50 hover:border-blue-500/40 text-zinc-500 hover:text-blue-400 bg-zinc-900/30 hover:bg-blue-500/5 transition-all"
            >
              <Repeat2 size={20} className="group-hover:rotate-180 transition-transform duration-500" />
              <div className="text-left">
                <p className="text-sm font-semibold">Remix this Prompt</p>
                <p className="text-xs text-zinc-600">Fork and make it your own</p>
              </div>
            </Link>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/60 text-center">
                <p className="text-lg font-bold text-zinc-200">{likesCount}</p>
                <p className="text-xs text-zinc-600">Likes</p>
              </div>
              <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/60 text-center">
                <p className="text-lg font-bold text-zinc-200">{wordCount}</p>
                <p className="text-xs text-zinc-600">Words</p>
              </div>
              <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/60 text-center">
                <p className="text-lg font-bold text-zinc-200">{prompt.savedBy?.length || 0}</p>
                <p className="text-xs text-zinc-600">Saves</p>
              </div>
            </div>
          </div>

        </div>
      </motion.div>

      <Modal isOpen={showDelete} onClose={() => setShowDelete(false)} title="Delete Prompt">
        <p className="text-sm text-zinc-400 mb-6">Are you sure you want to delete this prompt? This action cannot be undone.</p>
        <div className="flex items-center gap-3">
          <button onClick={handleDelete} className="gradient-btn px-5 py-2.5 rounded-lg text-sm flex-1 font-semibold">Delete</button>
          <button
            onClick={() => setShowDelete(false)}
            className="px-5 py-2.5 rounded-lg text-sm font-medium text-zinc-400 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 transition-all flex-1"
          >
            Cancel
          </button>
        </div>
      </Modal>
    </div>
  );
}
