import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { User, Save, ArrowLeft, Settings, RotateCcw } from 'lucide-react';

export default function EditProfile() {
  const { currentUser, userProfile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: userProfile?.name || '',
    bio: userProfile?.bio || '',
  });
  const [saving, setSaving] = useState(false);

  const isAdmin = currentUser?.email === 'admin@gmail.com';

  const [fbConfig, setFbConfig] = useState(() => {
    try {
      const stored = localStorage.getItem('firebaseConfig');
      return stored ? JSON.parse(stored) : {
        apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
        authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
        projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
        storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
        messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
        appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
      };
    } catch {
      return {};
    }
  });

  const [savingFb, setSavingFb] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Name is required');
      return;
    }

    setSaving(true);
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        name: form.name.trim(),
        bio: form.bio.trim(),
      });
      await refreshProfile();
      toast.success('Profile updated!');
      navigate('/profile');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleFbConfigSave = async () => {
    if (!fbConfig.apiKey || !fbConfig.projectId) {
      toast.error('API Key and Project ID are required');
      return;
    }
    setSavingFb(true);
    try {
      localStorage.setItem('firebaseConfig', JSON.stringify(fbConfig));
      toast.success('Firebase config saved! Reloading page to apply changes...', { duration: 4000 });
      setTimeout(() => window.location.reload(), 2000);
    } catch {
      toast.error('Failed to save config');
    } finally {
      setSavingFb(false);
    }
  };

  const handleFbConfigReset = () => {
    localStorage.removeItem('firebaseConfig');
    setFbConfig({
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
      appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
    });
    toast.success('Config reset to defaults. Reloading...', { duration: 4000 });
    setTimeout(() => window.location.reload(), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <button
          onClick={() => navigate(-1)}
          className="group flex items-center gap-1.5 text-sm text-zinc-500 hover:text-blue-400 mb-6 transition-all"
        >
          <div className="p-1 rounded-lg bg-zinc-900 border border-zinc-800 group-hover:bg-blue-500/10 group-hover:border-blue-500/30 transition-all">
            <ArrowLeft size={14} />
          </div>
          Back
        </button>

        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <User size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-zinc-100">Edit Profile</h1>
            <p className="text-sm text-zinc-500">Update your personal information</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-center mb-6">
            <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-3xl shadow-lg shadow-blue-500/20">
              {form.name.charAt(0)?.toUpperCase() || 'U'}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-200 text-sm placeholder-zinc-600 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all"
              placeholder="Your name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              Bio
            </label>
            <textarea
              rows={4}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-200 text-sm placeholder-zinc-600 resize-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all"
              placeholder="Tell us about yourself..."
              maxLength={200}
            />
            <p className="text-xs text-zinc-700 mt-1 text-right">{form.bio.length}/200</p>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="gradient-btn px-6 py-3 rounded-lg text-sm flex items-center gap-2 disabled:opacity-70 font-semibold"
            >
              {saving ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <><Save size={18} /> Save Changes</>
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
        </form>

        {isAdmin && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-red-500 flex items-center justify-center shadow-lg shadow-red-500/20">
                <Settings size={20} className="text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-zinc-100">Firebase Configuration</h2>
                <p className="text-xs text-zinc-500">Admin only — changes reload the app</p>
              </div>
            </div>

            <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-6 sm:p-8 space-y-4">
              {[
                { key: 'apiKey', label: 'API Key' },
                { key: 'authDomain', label: 'Auth Domain' },
                { key: 'projectId', label: 'Project ID' },
                { key: 'storageBucket', label: 'Storage Bucket' },
                { key: 'messagingSenderId', label: 'Messaging Sender ID' },
                { key: 'appId', label: 'App ID' },
              ].map(({ key, label }) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                    {label}
                  </label>
                  <input
                    type="text"
                    value={fbConfig[key] || ''}
                    onChange={(e) => setFbConfig({ ...fbConfig, [key]: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-200 text-sm font-mono placeholder-zinc-600 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all"
                    placeholder={label}
                  />
                </div>
              ))}

              <div className="flex items-center gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleFbConfigSave}
                  disabled={savingFb}
                  className="gradient-btn px-6 py-3 rounded-lg text-sm flex items-center gap-2 disabled:opacity-70 font-semibold"
                >
                  {savingFb ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <><Save size={18} /> Save Firebase Config</>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleFbConfigReset}
                  className="px-6 py-3 rounded-lg text-sm font-medium text-zinc-400 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:text-zinc-200 transition-all flex items-center gap-2"
                >
                  <RotateCcw size={16} /> Reset to Defaults
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
