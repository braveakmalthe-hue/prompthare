import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Edit3, ArrowLeft } from 'lucide-react';
import { CATEGORIES } from '../utils/helpers';
import { PageLoader } from '../components/Loader';

export default function EditPrompt() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [form, setForm] = useState({ title: '', prompt: '', category: '', tags: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const docRef = doc(db, 'prompts', id);
        const snap = await getDoc(docRef);
        if (!snap.exists()) {
          toast.error('Prompt not found');
          navigate('/dashboard');
          return;
        }
        const data = snap.data();
        if (data.authorId !== currentUser.uid) {
          toast.error('You can only edit your own prompts');
          navigate('/dashboard');
          return;
        }
        setForm({
          title: data.title || '',
          prompt: data.prompt || '',
          category: data.category || '',
          tags: (data.tags || []).join(', '),
        });
      } catch { toast.error('Failed to load prompt'); navigate('/dashboard'); }
      finally { setLoading(false); }
    };
    fetch();
  }, [id, currentUser, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.prompt || !form.category) {
      toast.error('Please fill in all required fields');
      return;
    }

    setSaving(true);
    try {
      const tags = form.tags ? form.tags.split(',').map((t) => t.trim()).filter(Boolean) : [];
      await updateDoc(doc(db, 'prompts', id), {
        title: form.title,
        prompt: form.prompt,
        category: form.category,
        tags,
      });
      toast.success('Prompt updated!');
      navigate(`/prompt/${id}`);
    } catch { toast.error('Failed to update prompt'); }
    finally { setSaving(false); }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <button onClick={() => navigate(-1)} className="group flex items-center gap-1.5 text-sm text-zinc-500 hover:text-blue-400 mb-6 transition-all">
          <div className="p-1 rounded-lg bg-zinc-900 border border-zinc-800 group-hover:bg-blue-500/10 group-hover:border-blue-500/30 transition-all">
            <ArrowLeft size={14} />
          </div>
          Back
        </button>

        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Edit3 size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-zinc-100">Edit Prompt</h1>
            <p className="text-sm text-zinc-500">Update your prompt</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-6 sm:p-8 space-y-6">
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">Title <span className="text-red-500">*</span></label>
            <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-200 text-sm placeholder-zinc-600 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all" />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">Prompt <span className="text-red-500">*</span></label>
            <textarea required rows={6} value={form.prompt} onChange={(e) => setForm({ ...form, prompt: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-200 text-sm placeholder-zinc-600 resize-none font-mono focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all" />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">Category <span className="text-red-500">*</span></label>
            <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-200 text-sm focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all">
              <option value="">Select a category</option>
              {CATEGORIES.map((cat) => (<option key={cat} value={cat}>{cat}</option>))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">Tags <span className="text-zinc-600 font-normal">(comma separated)</span></label>
            <input type="text" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-200 text-sm placeholder-zinc-600 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all" />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button type="submit" disabled={saving}
              className="gradient-btn px-6 py-3 rounded-lg text-sm flex items-center gap-2 disabled:opacity-70 font-semibold">
              {saving ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <><Edit3 size={18} /> Save Changes</>}
            </button>
            <button type="button" onClick={() => navigate(-1)}
              className="px-6 py-3 rounded-lg text-sm font-medium text-zinc-400 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:text-zinc-200 transition-all">Cancel</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
