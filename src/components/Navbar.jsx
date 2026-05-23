import { useCallback, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import SearchBar from './SearchBar';
import {
  Menu, X, Sun, Moon, LogOut, User, Plus, Sparkles, Zap,
} from 'lucide-react';

export default function Navbar() {
  const { currentUser, userProfile, logout } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleSearch = useCallback((val) => {
    if (val && location.pathname !== '/dashboard') {
      navigate('/dashboard');
    }
  }, [location.pathname, navigate]);

  const isActive = (path) => location.pathname === path;

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch {
      // handled by context
    }
  };

  return (
    <nav className="sticky top-0 left-0 right-0 z-50 bg-zinc-950/90 backdrop-blur-xl border-b border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 rounded-lg bg-blue-500 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-blue-500/25">
              P
            </div>
            <span className="text-lg font-bold text-white hidden sm:block">PromptShare</span>
          </Link>

          <div className="hidden md:flex items-center flex-1 max-w-md mx-6">
            <SearchBar onSearch={handleSearch} placeholder="Search prompts..." />
          </div>

          <div className="hidden md:flex items-center gap-1">
            <Link
              to="/"
              className={`px-3 py-2 text-sm font-medium rounded-lg transition-all ${
                isActive('/')
                  ? 'text-blue-400 bg-blue-500/10'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
              }`}
            >
              Home
            </Link>
            <Link
              to="/dashboard"
              className={`px-3 py-2 text-sm font-medium rounded-lg transition-all ${
                isActive('/dashboard')
                  ? 'text-blue-400 bg-blue-500/10'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
              }`}
            >
              Explore
            </Link>
            {currentUser && (
              <Link
                to="/create"
                className="ml-2 gradient-btn px-4 py-2 rounded-lg text-sm flex items-center gap-1.5 font-semibold"
              >
                <Plus size={16} />
                Create
              </Link>
            )}
          </div>

          <div className="hidden md:flex items-center gap-1.5">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-all"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {currentUser ? (
              <div className="relative ml-1">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 p-1 rounded-lg hover:bg-zinc-800 transition-all"
                >
                  <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center text-white text-sm font-semibold shadow-sm">
                    {userProfile?.name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                </button>

                {profileOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
                    <div className="absolute right-0 top-12 w-56 bg-zinc-900 border border-zinc-800 rounded-xl p-2 z-20 animate-fade-in shadow-2xl shadow-black/40">
                      <div className="px-3 py-2.5 border-b border-zinc-800">
                        <p className="text-sm font-semibold text-zinc-100 truncate">{userProfile?.name}</p>
                        <p className="text-xs text-zinc-500 truncate">{currentUser.email}</p>
                      </div>
                      <Link
                        to="/profile"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2.5 text-sm rounded-lg text-zinc-300 hover:bg-zinc-800 transition-all mt-1"
                      >
                        <User size={16} /> Profile
                      </Link>
                      <Link
                        to="/saved"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2.5 text-sm rounded-lg text-zinc-300 hover:bg-zinc-800 transition-all"
                      >
                        <Sparkles size={16} /> Saved Prompts
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-2.5 w-full px-3 py-2.5 text-sm rounded-lg text-red-400 hover:bg-red-500/10 transition-all mt-1"
                      >
                        <LogOut size={16} /> Logout
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2 ml-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-all"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="gradient-btn px-4 py-2 rounded-lg text-sm font-semibold"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          <button
            className="md:hidden p-2 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-all"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-zinc-900/95 backdrop-blur-xl border-t border-zinc-800 animate-fade-in">
          <div className="px-4 py-4 space-y-2">
            <div className="mb-3">
              <SearchBar onSearch={handleSearch} placeholder="Search prompts..." />
            </div>
            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive('/')
                  ? 'text-blue-400 bg-blue-500/10'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
              }`}
            >
              <Zap size={16} /> Home
            </Link>
            <Link
              to="/dashboard"
              onClick={() => setMenuOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive('/dashboard')
                  ? 'text-blue-400 bg-blue-500/10'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
              }`}
            >
              <Sparkles size={16} /> Explore
            </Link>
            {currentUser && (
              <Link
                to="/create"
                onClick={() => setMenuOpen(false)}
                className="gradient-btn flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold"
              >
                <Plus size={16} /> Create Prompt
              </Link>
            )}
            <div className="flex items-center gap-2 pt-3 mt-3 border-t border-zinc-800">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-all"
              >
                {darkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              {currentUser ? (
                <>
                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-all"
                  >
                    <User size={16} /> Profile
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg text-red-400 hover:bg-red-500/10 transition-all"
                  >
                    <LogOut size={16} /> Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMenuOpen(false)} className="px-3 py-2 text-sm rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-all">Login</Link>
                  <Link to="/register" onClick={() => setMenuOpen(false)} className="gradient-btn px-3 py-2 rounded-lg text-sm font-semibold">Sign Up</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
