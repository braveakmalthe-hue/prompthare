import { FileText, Search, Heart, Bookmark, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

const icons = {
  prompts: FileText,
  search: Search,
  likes: Heart,
  saved: Bookmark,
  create: Plus,
};

export default function EmptyState({ icon = 'prompts', title, description, action, actionLink }) {
  const Icon = icons[icon] || FileText;

  return (
    <div className="text-center py-16 bg-zinc-900/30 border border-zinc-800/30 rounded-xl">
      <div className="w-16 h-16 mx-auto mb-4 rounded-xl bg-zinc-800/50 border border-zinc-700/50 flex items-center justify-center">
        <Icon size={28} className="text-zinc-600" />
      </div>
      <h3 className="text-base font-semibold text-zinc-300 mb-1">{title}</h3>
      <p className="text-sm text-zinc-600 max-w-sm mx-auto mb-6">{description}</p>
      {action && actionLink && (
        <Link
          to={actionLink}
          className="gradient-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold"
        >
          <Plus size={16} />
          {action}
        </Link>
      )}
    </div>
  );
}
