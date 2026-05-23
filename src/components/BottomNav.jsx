import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Home, Grid, Plus, Bookmark, User } from 'lucide-react';

export default function BottomNav() {
  const { currentUser } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const links = [
    { to: '/', icon: Home, label: 'Home' },
    { to: '/dashboard', icon: Grid, label: 'Explore' },
    ...(currentUser
      ? [{ to: '/create', icon: Plus, label: 'Create' }]
      : []),
    ...(currentUser
      ? [{ to: '/saved', icon: Bookmark, label: 'Saved' }]
      : [{ to: '/login', icon: User, label: 'Login' }]),
    ...(currentUser
      ? [{ to: '/profile', icon: User, label: 'Profile' }]
      : []),
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-zinc-950/90 backdrop-blur-xl border-t border-zinc-800 pb-safe">
      <div className="flex items-center justify-around h-16">
        {links.map(({ to, icon: Icon, label }) => (
          <Link
            key={to}
            to={to}
            className={`flex flex-col items-center gap-0.5 px-3 py-1.5 transition-all ${
              isActive(to)
                ? 'text-blue-400'
                : 'text-zinc-600 hover:text-zinc-300'
            }`}
          >
            <Icon size={20} />
            <span className="text-[10px] font-medium">{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
