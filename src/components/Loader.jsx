import { Loader2 } from 'lucide-react';

export default function Loader({ text = 'Loading...', size = 'md' }) {
  const sizes = { sm: 'h-5 w-5', md: 'h-8 w-8', lg: 'h-12 w-12' };

  return (
    <div className="flex flex-col items-center justify-center py-20">
      <Loader2 className={`${sizes[size]} text-blue-500 animate-spin mb-3`} />
      <p className="text-sm text-zinc-500">{text}</p>
    </div>
  );
}

export function PageLoader({ text = 'Loading...' }) {
  return (
    <div className="min-h-[calc(100vh-10rem)] flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/20 animate-pulse">
          <Loader2 size={24} className="text-white animate-spin" />
        </div>
        <p className="text-sm text-zinc-500">{text}</p>
      </div>
    </div>
  );
}
