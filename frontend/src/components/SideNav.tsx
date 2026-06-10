'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';

interface SideNavProps {
  activeSegment?: string;
}

export default function SideNav({ activeSegment }: SideNavProps) {
  const { activeUser } = useAuth();
  
  const links = [
    { name: 'AI Planner', icon: 'smart_toy', href: '/plan', segment: 'plan' },
    { name: 'World Map', icon: 'explore_nearby', href: '/map', segment: 'map' },
    { name: 'Community', icon: 'group', href: '/community', segment: 'community' },
    { name: 'My Stats', icon: 'military_tech', href: '/profile', segment: 'profile' },
    { name: 'Dashboard', icon: 'dashboard', href: '/dashboard', segment: 'dashboard' },
  ];

  const [stats, setStats] = useState<{ followersCount: number; followingCount: number } | null>(null);

  useEffect(() => {
    if (!activeUser || !activeUser.id) return;
    const fetchStats = async () => {
      try {
        const res = await fetch(`http://localhost:3001/api/social/stats/${activeUser.id}`);
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (e) {
        console.error('Failed to fetch follow stats:', e);
      }
    };
    fetchStats();

    const handleFollowChange = () => {
      fetchStats();
    };
    window.addEventListener('follow-change', handleFollowChange);
    return () => {
      window.removeEventListener('follow-change', handleFollowChange);
    };
  }, [activeUser]);

  return (
    <aside className="hidden md:flex flex-col py-8 gap-4 bg-surface-container-low border-r border-outline-variant/20 fixed left-0 top-0 h-full w-72 z-40 transition-transform shadow-lg pt-24">
      <div className="px-6 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden border border-primary/20 bg-surface-container shrink-0">
            <img 
              src={activeUser.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'} 
              alt={activeUser.username} 
              className="w-full h-full object-cover" 
            />
          </div>
          <div>
            <h5 className="font-display text-sm font-semibold text-primary truncate max-w-[150px]">
              {activeUser.fullName || activeUser.username}
            </h5>
            <p className="text-on-surface-variant text-[11px]">
              Adventurer Level {Math.floor(activeUser.exploredScore / 100) + 1}
            </p>
            {stats && (
              <p className="text-[10px] text-on-surface-variant/70 mt-0.5 font-medium">
                {stats.followersCount} Followers · {stats.followingCount} Following
              </p>
            )}
          </div>
        </div>
      </div>
      <div className="flex-1 flex flex-col gap-2">
        {links.map((link) => {
          const isActive = activeSegment === link.segment;
          return (
            <Link
              key={link.name}
              href={link.href}
              className={`flex items-center gap-4 px-4 py-3 mx-2 rounded-xl transition-all ${
                isActive
                  ? 'bg-primary-container text-primary font-semibold'
                  : 'text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              <span className="material-symbols-outlined">{link.icon}</span>
              <span className="text-sm">{link.name}</span>
            </Link>
          );
        })}
      </div>
      <div className="px-6 mt-auto">
        <Link
          href="/plan"
          className="w-full py-4 bg-primary text-white rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-md"
        >
          <span className="material-symbols-outlined">add</span>
          Plan New Trip
        </Link>
      </div>
    </aside>
  );
}
