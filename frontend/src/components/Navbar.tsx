'use client';

import Link from 'next/link';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-surface/80 backdrop-blur-md border-b border-outline-variant/30 shadow-sm h-20 flex justify-between items-center px-6 md:px-12">
      <div className="flex items-center gap-6">
        <Link href="/" className="font-display text-2xl font-bold text-primary tracking-tight">
          TerraSeeker
        </Link>
        <nav className="hidden md:flex items-center gap-8 ml-10">
          <Link href="/explore" className="text-on-surface-variant hover:text-primary transition-colors font-semibold text-sm">
            Explore
          </Link>
          <Link href="/community" className="text-on-surface-variant hover:text-primary transition-colors font-semibold text-sm">
            Community
          </Link>
        </nav>
      </div>
      <div className="flex items-center gap-6">
        <button className="material-symbols-outlined text-on-surface-variant cursor-pointer hover:scale-105 active:scale-95 transition-transform">
          notifications
        </button>
        {user ? (
          <div className="flex items-center gap-4">
            <Link href="/profile" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
              <div className="w-8 h-8 rounded-full overflow-hidden border border-primary/20 bg-surface-container shrink-0">
                <img 
                  src={user.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'} 
                  alt={user.username} 
                  className="w-full h-full object-cover" 
                />
              </div>
              <span className="hidden sm:inline text-xs font-bold text-primary">@{user.username}</span>
            </Link>
            <button 
              onClick={logout} 
              className="text-xs text-on-surface-variant hover:text-error font-semibold flex items-center gap-1 cursor-pointer transition-colors border border-outline-variant/30 px-3 py-1.5 rounded-xl hover:bg-error-container/20"
            >
              <span className="material-symbols-outlined text-[16px]">logout</span>
              <span className="hidden md:inline">Sign Out</span>
            </button>
          </div>
        ) : (
          <Link 
            href="/login" 
            className="bg-primary text-white text-xs font-semibold px-4 py-2.5 rounded-xl hover:scale-105 active:scale-95 transition-all shadow-sm flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[16px]">login</span>
            <span>Sign In</span>
          </Link>
        )}
      </div>
    </header>
  );
}
