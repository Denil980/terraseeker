'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Navbar from '../../components/Navbar';
import SideNav from '../../components/SideNav';
import MobileBottomNav from '../../components/MobileBottomNav';
import Footer from '../../components/Footer';
import { useAuth } from '../../context/AuthContext';
import dynamic from 'next/dynamic';

const ProfileHeatmap = dynamic(() => import('../../components/ProfileHeatmap'), { ssr: false });

export default function Profile() {
  const { activeUser } = useAuth();
  const [customCountryColors, setCustomCountryColors] = useState<Record<string, string>>({});
  const [configuringCountry, setConfiguringCountry] = useState<string | null>(null);

  // Animation variants
  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
  } as const;

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  } as const;

  const level = Math.floor(activeUser.exploredScore / 100) + 1;
  const percentUnlocked = Math.min(activeUser.countriesVisited.length * 10, 100) + '%';
  const xp = `${(activeUser.exploredScore % 100) * 10} / 1000 XP`;

  const recentJournals = activeUser.countriesVisited.length > 0 
    ? activeUser.countriesVisited.map((country, idx) => ({
        id: `country-${idx}`,
        title: `Explored ${country}`,
        snippet: `Successfully completed exploration checkpoints in ${country}. Saved spatial itineraries and updated adventure logs.`,
        date: new Date(Date.now() - idx * 24 * 60 * 60 * 1000 * 3).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        category: idx % 2 === 0 ? 'adventure' : 'culture'
      }))
    : [
        {
          id: 'no-country',
          title: 'Journey Awaiting',
          snippet: 'You have not marked any countries visited. Plan a trip or explore destinations to build your logs.',
          date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          category: 'exploration'
        }
      ];

  const user = {
    username: activeUser.username,
    fullName: activeUser.fullName || activeUser.username,
    title: activeUser.exploredScore >= 800 ? 'Chief Discovery Officer' : activeUser.exploredScore >= 400 ? 'Pro Adventurer' : 'Novice Explorer',
    avatarUrl: activeUser.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
    level,
    xp,
    unlockedCountries: activeUser.countriesVisited.length,
    percentUnlocked,
    exploredScore: activeUser.exploredScore,
    recentJournals
  };

  return (
    <div className="min-h-screen flex flex-col relative bg-surface overflow-x-hidden pb-16 md:pb-0">
      <Navbar />
      <SideNav activeSegment="profile" />

      {/* Main Content Layout Container */}
      <div className="flex-1 md:pl-72 pt-20">
        <main className="px-6 md:px-12 py-10 space-y-12 max-w-7xl mx-auto">
          
          {/* Profile Header banner */}
          <motion.section 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white p-6 md:p-8 rounded-3xl border border-outline-variant/20 shadow-sm flex flex-col md:flex-row items-center gap-6 justify-between"
          >
            <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
              <div className="w-24 h-24 rounded-full border-4 border-primary overflow-hidden bg-surface-container shrink-0">
                <img
                  className="w-full h-full object-cover"
                  alt={user.fullName}
                  src={user.avatarUrl}
                />
              </div>
              <div className="space-y-1">
                <h1 className="font-display text-2xl font-extrabold text-primary">{user.fullName}</h1>
                <p className="text-xs text-on-surface-variant">@{user.username} • {user.title}</p>
                <div className="flex flex-wrap gap-2 pt-2 justify-center md:justify-start">
                  <span className="text-[9px] font-bold bg-secondary-container text-on-secondary-container px-2.5 py-1 rounded-full uppercase tracking-wider">
                    {user.level} Level
                  </span>
                  <span className="text-[9px] font-bold bg-surface-container border border-outline-variant/30 text-primary px-2.5 py-1 rounded-full uppercase">
                    Master Explorer
                  </span>
                </div>
              </div>
            </div>

            {/* Explored progress */}
            <div className="bg-surface-container-low p-6 rounded-2xl border border-outline-variant/20 flex flex-col gap-3 w-64 shadow-inner">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-primary">World Explorer Progress</span>
                <span className="font-bold text-secondary">{user.percentUnlocked}</span>
              </div>
              <div className="w-full bg-surface-container-high rounded-full h-2">
                <div className="bg-secondary h-2 rounded-full w-[72%]"></div>
              </div>
              <div className="flex justify-between items-center text-[10px] text-on-surface-variant font-semibold">
                <span>{user.unlockedCountries} Countries Visited</span>
                <span>{user.xp}</span>
              </div>
            </div>
          </motion.section>

          {/* Visited World Map Heatmap Card */}
          <motion.section 
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.6 }}
            className="bg-white p-6 md:p-8 rounded-3xl border border-outline-variant/20 shadow-sm space-y-6"
          >
            <div>
              <h2 className="font-display text-xl font-bold text-primary">Your Exploration Heatmap</h2>
              <p className="text-xs text-on-surface-variant mt-1">Countries shaded in green are unlocked.</p>
            </div>
            
            <div className="relative rounded-2xl overflow-hidden bg-primary-container border border-outline-variant/10 h-[550px] z-0">
              <ProfileHeatmap 
                countriesVisited={activeUser.countriesVisited} 
                customCountryColors={customCountryColors}
                onCountryClick={(name) => setConfiguringCountry(name)}
              />
              <div className="absolute top-4 right-4 bg-white/95 backdrop-blur px-3 py-2 rounded-xl border border-outline-variant/30 flex items-center gap-2 shadow-sm text-xs font-bold text-primary animate-pulse z-20">
                <span className="material-symbols-outlined text-sm">score</span>
                Score: {user.exploredScore} XP
              </div>

              {/* Floating Color Customization Popover */}
              {configuringCountry && (
                <div className="absolute bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80 bg-white/95 backdrop-blur-md p-5 rounded-2xl border border-outline-variant/30 shadow-lg z-20 flex flex-col gap-3">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-primary text-sm">palette</span>
                      <span className="font-display font-bold text-xs text-primary">Color: {configuringCountry}</span>
                    </div>
                    <button 
                      onClick={() => setConfiguringCountry(null)}
                      className="material-symbols-outlined text-xs text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                    >
                      close
                    </button>
                  </div>
                  
                  <p className="text-[10px] text-on-surface-variant leading-normal">
                    Choose a custom color to shade this country on your Explorer Heatmap, or select default to reset.
                  </p>
                  
                  <div className="flex flex-wrap gap-2.5 pt-1.5">
                    {[
                      { name: 'Visited Green', color: '#22c55e' },
                      { name: 'Opponent Orange', color: '#f97316' },
                      { name: 'Opponent Red', color: '#ef4444' },
                      { name: 'Premium Blue', color: '#3b82f6' },
                      { name: 'Mystery Purple', color: '#a855f7' },
                    ].map((cfg) => (
                      <button
                        key={cfg.name}
                        onClick={() => {
                          setCustomCountryColors(prev => ({
                            ...prev,
                            [configuringCountry.toLowerCase()]: cfg.color
                          }));
                        }}
                        className="w-7 h-7 rounded-full border border-outline-variant/30 flex items-center justify-center transition-transform hover:scale-110 cursor-pointer shadow-sm relative group"
                        style={{ backgroundColor: cfg.color }}
                        title={cfg.name}
                      >
                        {customCountryColors[configuringCountry.toLowerCase()] === cfg.color && (
                          <span className="material-symbols-outlined text-[10px] text-white font-bold">check</span>
                        )}
                        <span className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-primary text-white text-[8px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-30">
                          {cfg.name}
                        </span>
                      </button>
                    ))}

                    {/* Reset Button */}
                    <button
                      onClick={() => {
                        setCustomCountryColors(prev => {
                          const copy = { ...prev };
                          delete copy[configuringCountry.toLowerCase()];
                          return copy;
                        });
                      }}
                      className="w-7 h-7 rounded-full border border-outline-variant/30 flex items-center justify-center bg-white hover:scale-110 transition-transform cursor-pointer shadow-sm relative group"
                      title="Reset Default"
                    >
                      {!customCountryColors[configuringCountry.toLowerCase()] && (
                        <span className="material-symbols-outlined text-[10px] text-primary font-bold">check</span>
                      )}
                      <span className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-primary text-white text-[8px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-30">
                        Default
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.section>

          {/* Journey Log grid */}
          <section className="space-y-6">
            <h2 className="font-display text-xl font-bold text-primary">Recent Journey logs</h2>
            <motion.div 
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {user.recentJournals.map((log) => (
                <motion.div 
                  key={log.id} 
                  variants={fadeInUp}
                  whileHover={{ y: -4, scale: 1.01, transition: { duration: 0.2 } }}
                  className="bg-white p-6 rounded-2xl border border-outline-variant/20 shadow-sm flex flex-col justify-between gap-4 cursor-default"
                >
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-bold bg-secondary-container text-on-secondary-container px-2 py-0.5 rounded uppercase tracking-wider">
                        {log.category}
                      </span>
                      <span className="text-[10px] text-on-surface-variant font-mono">{log.date}</span>
                    </div>
                    <h3 className="font-display font-semibold text-sm text-primary">{log.title}</h3>
                    <p className="text-xs text-on-surface-variant leading-relaxed">{log.snippet}</p>
                  </div>
                  <div className="border-t border-outline-variant/10 pt-4 flex justify-between items-center">
                    <button className="text-[11px] font-bold text-primary hover:underline flex items-center gap-0.5 cursor-pointer">
                      View Journal <span className="material-symbols-outlined text-[10px]">arrow_right_alt</span>
                    </button>
                    <div className="flex gap-2">
                      <button className="material-symbols-outlined text-xs text-on-surface-variant hover:text-primary transition-colors cursor-pointer">favorite</button>
                      <button className="material-symbols-outlined text-xs text-on-surface-variant hover:text-primary transition-colors cursor-pointer">share</button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </section>

        </main>
        
        <Footer />
      </div>
      <MobileBottomNav activeSegment="profile" />
    </div>
  );
}
