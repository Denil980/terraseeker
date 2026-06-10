'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState(''); // Simulated password
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      setError('Username is required.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await login(username.trim());
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Account might not exist.');
    } finally {
      setLoading(false);
    }
  };

  // Animation variants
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
          className="w-full max-w-md p-8 md:p-10 rounded-3xl glass-card border border-outline-variant/30 shadow-2xl flex flex-col gap-6"
        >
          <div className="text-center space-y-2">
            <h2 className="font-display text-3xl font-extrabold text-primary tracking-tight">Welcome Back</h2>
            <p className="text-sm text-on-surface-variant">Access your custom AI itineraries and maps</p>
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

          <form onSubmit={handleLogin} className="space-y-5">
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
                  placeholder="explorer_denil"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 bg-white border border-outline-variant/30 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all shadow-sm placeholder:text-on-surface-variant/40 text-on-surface"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="password" className="text-xs font-bold text-primary tracking-wide uppercase flex justify-between">
                <span>Password</span>
                <span className="text-[10px] text-on-surface-variant/50 normal-case font-normal">(Optional / Simulated)</span>
              </label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-4 text-on-surface-variant text-[20px]">
                  lock
                </span>
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 bg-white border border-outline-variant/30 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all shadow-sm placeholder:text-on-surface-variant/40 text-on-surface"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-primary text-white rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100 shadow-md cursor-pointer mt-6"
            >
              {loading ? (
                <>
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span>Verifying explorer...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[20px]">explore</span>
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          <div className="text-center text-xs text-on-surface-variant">
            <span>New adventurer? </span>
            <Link href="/register" className="font-bold text-secondary hover:text-primary transition-colors underline">
              Create an account
            </Link>
          </div>

          <div className="border-t border-outline-variant/20 pt-4 flex flex-col gap-2">
            <p className="text-[10px] text-center text-on-surface-variant/60">
              Tip: You can log in using the pre-seeded account handle: <br />
              <strong className="text-primary font-bold">explorer_denil</strong> (no password required).
            </p>
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
