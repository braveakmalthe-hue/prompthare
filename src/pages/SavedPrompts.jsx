import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import PromptCard from '../components/PromptCard';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { motion } from 'framer-motion';
import { Bookmark } from 'lucide-react';

export default function SavedPrompts() {
  const { currentUser } = useAuth();
  const [prompts, setPrompts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;
    const q = query(collection(db, 'prompts'), where('savedBy', 'array-contains', currentUser.uid));
    const unsub = onSnapshot(q, (snap) => {
      setPrompts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return unsub;
  }, [currentUser]);

  if (loading) return <Loader size="lg" text="Loading saved prompts..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Bookmark size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-zinc-100">Saved Prompts</h1>
            <p className="text-sm text-zinc-500">Prompts you've bookmarked</p>
          </div>
        </div>

        {prompts.length === 0 ? (
          <EmptyState
            icon="saved"
            title="No saved prompts"
            description="Save prompts you like by clicking the bookmark icon on any prompt card."
            action="Browse Prompts"
            actionLink="/dashboard"
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {prompts.map((prompt) => (
              <PromptCard key={prompt.id} prompt={prompt} saved={true} />
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
