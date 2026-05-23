import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc, collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import PromptCard from '../components/PromptCard';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { motion } from 'framer-motion';
import { User, Mail, Calendar, Edit3, Grid, Bookmark, FolderOpen, Medal, Star } from 'lucide-react';
import { timeAgo } from '../utils/helpers';

const TABS = [
  { id: 'prompts', label: 'Shared Prompts', icon: Grid },
  { id: 'saved', label: 'Saved', icon: Bookmark },
  { id: 'collections', label: 'Collections', icon: FolderOpen },
];

export default function Profile() {
  const { id } = useParams();
  const { currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [prompts, setPrompts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('prompts');

  const uid = id || currentUser?.uid;

  useEffect(() => {
    if (!uid) return;
    const fetchProfile = async () => {
      const docRef = doc(db, 'users', uid);
      const snap = await getDoc(docRef);
      if (snap.exists()) setProfile(snap.data());
      setLoading(false);
    };
    fetchProfile();

    const q = query(collection(db, 'prompts'), where('authorId', '==', uid), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setPrompts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, [uid]);

  if (loading) return <Loader size="lg" text="Loading profile..." />;
  if (!profile) return <EmptyState icon="prompts" title="User not found" description="This user does not exist." />;

  const isOwn = currentUser?.uid === uid;
  const totalLikes = prompts.reduce((sum, p) => sum + (p.likes || 0), 0);
  const topPrompt = prompts.reduce((best, p) => (p.likes || 0) > (best?.likes || 0) ? p : best, null);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Profile Header */}
        <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-6 sm:p-8 mb-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            <div className="relative">
              <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-3xl shadow-lg shadow-blue-500/20">
                {profile.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              {topPrompt && (
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-yellow-500 flex items-center justify-center shadow-lg">
                  <Star size={12} className="text-white fill-white" />
                </div>
              )}
            </div>
            <div className="flex-1 text-center sm:text-left">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <h1 className="text-2xl font-bold text-zinc-100">{profile.name}</h1>
                {isOwn && (
                  <Link to="/edit-profile" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 border border-zinc-700 text-xs font-medium text-zinc-400 hover:text-zinc-200 hover:bg-zinc-700 transition-all">
                    <Edit3 size={12} /> Edit Profile
                  </Link>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mt-2 text-sm text-zinc-500">
                <span className="flex items-center gap-1.5"><Mail size={14} /> {profile.email}</span>
                {profile.createdAt && (
                  <span className="flex items-center gap-1.5"><Calendar size={14} /> Joined {timeAgo(profile.createdAt)}</span>
                )}
              </div>
              {profile.bio && <p className="text-sm text-zinc-400 mt-3 max-w-lg">{profile.bio}</p>}

              {/* Badge Row */}
              <div className="flex flex-wrap items-center gap-2 mt-4">
                <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400">
                  <Medal size={12} /> {prompts.length} prompts
                </span>
                <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400">
                  <Star size={12} /> {totalLikes} likes
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 mb-6 p-1 rounded-xl bg-zinc-900 border border-zinc-800 w-fit">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                    : 'text-zinc-500 hover:text-zinc-300 border border-transparent'
                }`}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {activeTab === 'prompts' && (
          <>
            {prompts.length === 0 ? (
              <EmptyState
                icon="prompts"
                title={isOwn ? 'No prompts yet' : 'No prompts'}
                description={isOwn ? 'Share your first prompt with the community!' : "This user hasn't shared any prompts yet."}
                action={isOwn ? 'Create Prompt' : undefined}
                actionLink={isOwn ? '/create' : undefined}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {prompts.map((prompt) => (
                  <PromptCard key={prompt.id} prompt={prompt} />
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'saved' && (
          <div className="text-center py-16 bg-zinc-900/30 border border-zinc-800/30 rounded-xl">
            <Bookmark size={40} className="mx-auto text-zinc-700 mb-3" />
            <p className="text-sm text-zinc-500 font-medium">Saved prompts</p>
            <p className="text-xs text-zinc-700 mt-1">Prompts you save will appear here</p>
            <Link to="/saved" className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-lg text-sm font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition-all">
              <Bookmark size={14} /> View Saved
            </Link>
          </div>
        )}

        {activeTab === 'collections' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {['Favorites', 'Writing', 'Coding', 'Marketing', 'Design', 'Misc'].map((name, i) => (
              <div
                key={name}
                className="group p-5 rounded-xl bg-zinc-900/60 border border-zinc-800/60 hover:border-blue-500/30 hover:bg-blue-500/5 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    ['bg-yellow-500/20 text-yellow-400',
                     'bg-green-500/20 text-green-400',
                     'bg-cyan-500/20 text-cyan-400',
                     'bg-purple-500/20 text-purple-400',
                     'bg-pink-500/20 text-pink-400',
                     'bg-zinc-500/20 text-zinc-400'][i]
                  }`}>
                    <FolderOpen size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-zinc-200 group-hover:text-blue-400 transition-colors">{name}</p>
                    <p className="text-xs text-zinc-600">{Math.floor(Math.random() * 12)} prompts</p>
                  </div>
                </div>
                <div className="flex -space-x-2">
                  {[...Array(3)].map((_, j) => (
                    <div key={j} className="w-7 h-7 rounded-md bg-zinc-800 border border-zinc-700 flex items-center justify-center text-[10px] font-bold text-zinc-600">
                      {String.fromCharCode(65 + (i * 3 + j) % 26)}
                    </div>
                  ))}
                  <div className="w-7 h-7 rounded-md bg-zinc-800/50 border border-dashed border-zinc-700 flex items-center justify-center text-[10px] text-zinc-700">
                    +
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
