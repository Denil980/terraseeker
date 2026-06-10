'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

const PRESET_AVATARS = [
  { name: 'Nomad', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80' },
  { name: 'Alpine', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80' },
  { name: 'Forest', url: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=150&q=80' },
  { name: 'Sailor', url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80' },
];

const COUNTRY_OPTIONS = [
  'Japan', 'Chile', 'Switzerland', 'Tanzania', 'Iceland', 
  'United States', 'France', 'Italy', 'Australia', 'Peru'
];

export default function Register() {
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState(PRESET_AVATARS[0].url);
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [customAvatar, setCustomAvatar] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const router = useRouter();

  const handleCountryToggle = (country: string) => {
    setSelectedCountries(prev => 
      prev.includes(country) 
        ? prev.filter(c => c !== country) 
        : [...prev, country]
    );
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !fullName.trim()) {
      setError('Username and Full Name are required.');
      return;
    }

    // Username format validation: letters, numbers, underscores only
    const usernameRegex = /^[a-zA-Z0-9_]+$/;
    if (!usernameRegex.test(username.trim())) {
      setError('Username can only contain letters, numbers, and underscores.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await signup(
        username.trim().toLowerCase(),
        fullName.trim(),
        avatarUrl.trim(),
        selectedCountries
      );
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed. Try a different username.');
    } finally {
      setLoading(false);
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 30 },
    visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' as any } }
  };

  return (
    <div className="min-h-screen flex flex-col relative bg-surface overflow-x-hidden">
      <Navbar />

      {/* Global Ambient Glows */}
      <div className="fixed -top-[10%] -left-[10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="fixed -bottom-[10%] -right-[10%] w-[50%] h-[50%] bg-secondary/5 rounded-full blur-[140px] pointer-events-none"></div>
      
      {/* Noise background texture */}
      <div className="noise" />

      <main className="flex-1 flex items-center justify-center px-6 py-24 z-10">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={cardVariants}
          className="w-full max-w-xl p-8 md:p-10 rounded-3xl glass-card border border-outline-variant/30 shadow-2xl flex flex-col gap-6"
        >
          <div className="text-center space-y-2">
            <h2 className="font-display text-3xl font-extrabold text-primary tracking-tight">Create Explorer Profile</h2>
            <p className="text-sm text-on-surface-variant">Build your custom adventurer identity on TerraSeeker</p>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-error-container border border-error/20 text-on-error-container p-4 rounded-2xl flex items-start gap-3"
            >
              <span className="material-symbols-outlined text-error shrink-0">error</span>
              <p className="text-xs font-semibold">{error}</p>
            </motion.div>
          )}

          <form onSubmit={handleRegister} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor="fullName" className="text-xs font-bold text-primary tracking-wide uppercase">
                  Full Name
                </label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-4 text-on-surface-variant text-[20px]">
                    person
                  </span>
                  <input
                    id="fullName"
                    type="text"
                    placeholder="Julian Vance"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-white border border-outline-variant/30 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all shadow-sm text-on-surface"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="username" className="text-xs font-bold text-primary tracking-wide uppercase">
                  Explorer Handle / Username
                </label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-4 text-on-surface-variant text-[20px]">
                    alternate_email
                  </span>
                  <input
                    id="username"
                    type="text"
                    placeholder="julian_vance"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-white border border-outline-variant/30 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all shadow-sm text-on-surface"
                  />
                </div>
              </div>
            </div>

            {/* Avatar Selection */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-primary tracking-wide uppercase">
                  Explorer Avatar
                </label>
                <button
                  type="button"
                  onClick={() => setCustomAvatar(!customAvatar)}
                  className="text-xs text-secondary font-semibold hover:underline"
                >
                  {customAvatar ? 'Select Preset' : 'Enter Custom URL'}
                </button>
              </div>

              {customAvatar ? (
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-4 text-on-surface-variant text-[20px]">
                    link
                  </span>
                  <input
                    type="text"
                    placeholder="https://example.com/avatar.jpg"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-white border border-outline-variant/30 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all shadow-sm text-on-surface"
                  />
                </div>
              ) : (
                <div className="flex flex-wrap gap-4 items-center justify-center p-4 bg-white/40 border border-outline-variant/20 rounded-2xl">
                  {PRESET_AVATARS.map((avatar) => {
                    const isSelected = avatarUrl === avatar.url;
                    return (
                      <button
                        key={avatar.name}
                        type="button"
                        onClick={() => setAvatarUrl(avatar.url)}
                        className={`relative w-14 h-14 rounded-full overflow-hidden border-2 transition-all cursor-pointer ${
                          isSelected ? 'border-primary scale-110 shadow-md' : 'border-transparent opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img src={avatar.url} alt={avatar.name} className="w-full h-full object-cover" />
                        {isSelected && (
                          <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                            <span className="material-symbols-outlined text-white text-[16px] font-bold">check</span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Countries Selection */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-primary tracking-wide uppercase">
                Countries Visited
              </label>
              <p className="text-[10px] text-on-surface-variant">Select the countries you have already explored</p>
              <div className="flex flex-wrap gap-2 p-4 bg-white/40 border border-outline-variant/20 rounded-2xl max-h-40 overflow-y-auto no-scrollbar">
                {COUNTRY_OPTIONS.map((country) => {
                  const isSelected = selectedCountries.includes(country);
                  return (
                    <button
                      key={country}
                      type="button"
                      onClick={() => handleCountryToggle(country)}
                      className={`text-xs px-3 py-1.5 rounded-full border transition-all cursor-pointer flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-secondary text-white border-secondary font-semibold shadow-sm'
                          : 'bg-white text-on-surface-variant border-outline-variant/30 hover:border-outline'
                      }`}
                    >
                      <span>{country}</span>
                      {isSelected && (
                        <span className="material-symbols-outlined text-[12px]">check</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-primary text-white rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100 shadow-md cursor-pointer mt-4"
            >
              {loading ? (
                <>
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span>Creating profile...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[20px]">person_add</span>
                  <span>Create Account</span>
                </>
              )}
            </button>
          </form>

          <div className="text-center text-xs text-on-surface-variant">
            <span>Already have an account? </span>
            <Link href="/login" className="font-bold text-secondary hover:text-primary transition-colors underline">
              Sign In
            </Link>
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
