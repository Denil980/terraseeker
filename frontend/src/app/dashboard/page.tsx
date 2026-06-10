'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../../components/Navbar';
import SideNav from '../../components/SideNav';
import MobileBottomNav from '../../components/MobileBottomNav';
import Footer from '../../components/Footer';
import { useAuth } from '../../context/AuthContext';

interface Itinerary {
  id: string;
  title: string;
  description: string;
  duration: number;
  difficulty: string;
  budget: string;
  isPublic: boolean;
  createdAt: string;
}

export default function Dashboard() {
  const { activeUser } = useAuth();
  const [itineraries, setItineraries] = useState<Itinerary[]>([]);
  const [loading, setLoading] = useState(true);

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

  // Fetch user itineraries from backend
  useEffect(() => {
    async function fetchItineraries() {
      try {
        const res = await fetch(`http://localhost:3001/api/itineraries/user/${activeUser.id}`);
        if (res.ok) {
          const data = await res.json();
          setItineraries(data);
        }
      } catch (err) {
        console.warn('API error fallback. Serving mock dashboards:', err instanceof Error ? err.message : String(err));
        // Fallback default list
        setItineraries([
          {
            id: 'kyoto-saved',
            title: 'Kyoto Cultural Walk',
            description: '3-day exploration of Kyoto shrines, Zen temples, and local artisan experiences.',
            duration: 3,
            difficulty: 'easy',
            budget: 'moderate',
            isPublic: true,
            createdAt: new Date().toISOString()
          },
          {
            id: 'patagonia-saved',
            title: 'Patagonia Expedition',
            description: 'Torres del Paine photographer hiking route. Base Las Torres at sunrise.',
            duration: 5,
            difficulty: 'challenging',
            budget: 'moderate',
            isPublic: false,
            createdAt: new Date().toISOString()
          }
        ]);
      } finally {
        setLoading(false);
      }
    }

    fetchItineraries();
  }, [activeUser.id]);

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`http://localhost:3001/api/itineraries/${id}`, {
        method: 'DELETE',
        headers: {
          'x-user-id': activeUser.id
        }
      });
      if (res.ok) {
        setItineraries(prev => prev.filter(item => item.id !== id));
      }
    } catch {
      // Offline fallback
      setItineraries(prev => prev.filter(item => item.id !== id));
    }
  };

  const toggleShare = async (id: string, currentPublic: boolean) => {
    try {
      const res = await fetch(`http://localhost:3001/api/itineraries/${id}/public`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': activeUser.id
        },
        body: JSON.stringify({ isPublic: !currentPublic }),
      });
      if (res.ok) {
        setItineraries(prev => prev.map(item => item.id === id ? { ...item, isPublic: !currentPublic } : item));
      }
    } catch {
      // Offline fallback
      setItineraries(prev => prev.map(item => item.id === id ? { ...item, isPublic: !currentPublic } : item));
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative bg-surface overflow-x-hidden pb-16 md:pb-0">
      <Navbar />
      <SideNav activeSegment="dashboard" />

      {/* Main Layout Container */}
      <div className="flex-1 md:pl-72 pt-20">
        <main className="px-6 md:px-12 py-10 space-y-12 max-w-7xl mx-auto">
          
          {/* Header dashboard banner */}
          <motion.section 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white p-6 md:p-8 rounded-3xl border border-outline-variant/20 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
          >
            <div>
              <h1 className="font-display text-2xl md:text-3xl font-extrabold text-primary">Travel Dashboard</h1>
              <p className="text-xs text-on-surface-variant mt-1">Manage generated itineraries, bookings, and exploration scores.</p>
            </div>
            <div className="flex items-center gap-4 bg-surface-container px-4 py-3 rounded-2xl border border-outline-variant/30 w-fit">
              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white">
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                  military_tech
                </span>
              </div>
              <div>
                <p className="text-[10px] text-on-surface-variant uppercase">Adventurer Rank</p>
                <p className="text-xs font-bold text-primary">Level 24 • Master Explorer</p>
              </div>
            </div>
          </motion.section>

          {/* Stats Bento Cards */}
          <motion.section 
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            <motion.div 
              variants={fadeInUp}
              whileHover={{ y: -4, scale: 1.02, transition: { duration: 0.2 } }}
              className="bg-white p-6 rounded-2xl border border-outline-variant/20 shadow-sm flex items-center gap-4 cursor-default"
            >
              <div className="w-12 h-12 bg-secondary/10 text-secondary rounded-xl flex items-center justify-center">
                <span className="material-symbols-outlined">map</span>
              </div>
              <div>
                <h3 className="font-display font-semibold text-lg text-primary">12 Countries</h3>
                <p className="text-[10px] text-on-surface-variant uppercase tracking-wider">Visited Territories</p>
              </div>
            </motion.div>
            
            <motion.div 
              variants={fadeInUp}
              whileHover={{ y: -4, scale: 1.02, transition: { duration: 0.2 } }}
              className="bg-white p-6 rounded-2xl border border-outline-variant/20 shadow-sm flex items-center gap-4 cursor-default"
            >
              <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
                <span className="material-symbols-outlined">route</span>
              </div>
              <div>
                <h3 className="font-display font-semibold text-lg text-primary">{itineraries.length} Active</h3>
                <p className="text-[10px] text-on-surface-variant uppercase tracking-wider">Planned Expeditions</p>
              </div>
            </motion.div>

            <motion.div 
              variants={fadeInUp}
              whileHover={{ y: -4, scale: 1.02, transition: { duration: 0.2 } }}
              className="bg-white p-6 rounded-2xl border border-outline-variant/20 shadow-sm flex items-center gap-4 cursor-default"
            >
              <div className="w-12 h-12 bg-tertiary-container/30 text-on-tertiary-container rounded-xl flex items-center justify-center">
                <span className="material-symbols-outlined">military_tech</span>
              </div>
              <div>
                <h3 className="font-display font-semibold text-lg text-primary">7,480 XP</h3>
                <p className="text-[10px] text-on-surface-variant uppercase tracking-wider">Exploration Points</p>
              </div>
            </motion.div>
          </motion.section>

          {/* Active itineraries list */}
          <section className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="font-display text-xl font-bold text-primary">Your Saved Expeditions</h2>
              <Link href="/plan" className="px-4 py-2 bg-primary text-white text-xs font-semibold rounded-xl hover:scale-102 active:scale-95 transition-transform flex items-center gap-1">
                <span className="material-symbols-outlined text-xs">add</span> New Itinerary
              </Link>
            </div>

            {loading ? (
              <p className="text-xs text-on-surface-variant">Loading itineraries...</p>
            ) : itineraries.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl border border-outline-variant/20 text-center text-xs text-on-surface-variant animate-pulse">
                No saved itineraries yet. Propose a plan with Terra AI!
              </div>
            ) : (
              <motion.div 
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                <AnimatePresence>
                  {itineraries.map((itinerary) => (
                    <motion.div 
                      key={itinerary.id} 
                      variants={fadeInUp}
                      layout
                      exit={{ opacity: 0, scale: 0.9, y: 15 }}
                      whileHover={{ y: -4, scale: 1.01, transition: { duration: 0.2 } }}
                      className="bg-white p-5 rounded-2xl border border-outline-variant/20 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] font-bold bg-secondary-container text-on-secondary-container px-2 py-0.5 rounded uppercase">
                            {itinerary.duration} Days
                          </span>
                          <div className="flex gap-1">
                            <span className="text-[9px] font-bold bg-surface-container border border-outline-variant/30 text-primary px-2 py-0.5 rounded uppercase">
                              {itinerary.difficulty}
                            </span>
                          </div>
                        </div>
                        <h3 className="font-display font-semibold text-sm text-primary">{itinerary.title}</h3>
                        <p className="text-xs text-on-surface-variant line-clamp-2">{itinerary.description}</p>
                      </div>

                      <div className="flex items-center justify-between border-t border-outline-variant/10 pt-4 mt-2">
                        <button
                          onClick={() => toggleShare(itinerary.id, itinerary.isPublic)}
                          className={`flex items-center gap-1 text-[11px] font-bold cursor-pointer transition-colors ${
                            itinerary.isPublic ? 'text-secondary hover:text-secondary/80' : 'text-on-surface-variant hover:text-primary'
                          }`}
                        >
                          <span className="material-symbols-outlined text-xs">
                            {itinerary.isPublic ? 'visibility' : 'visibility_off'}
                          </span>
                          {itinerary.isPublic ? 'Shared Publicly' : 'Private'}
                        </button>

                        <div className="flex gap-2">
                          <Link href="/plan" className="px-3 py-1.5 bg-surface-container text-primary rounded-lg text-[10px] font-bold hover:bg-surface-container-high transition-colors">
                            Open Plan
                          </Link>
                          <button
                            onClick={() => handleDelete(itinerary.id)}
                            className="px-3 py-1.5 bg-error-container/20 text-error rounded-lg text-[10px] font-bold hover:bg-error-container/40 transition-colors cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </section>

          {/* Bookings & Travel Documents */}
          <section className="space-y-6">
            <h2 className="font-display text-xl font-bold text-primary">Upcoming Bookings</h2>
            <motion.div 
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {/* Booking 1 */}
              <motion.div 
                variants={fadeInUp}
                whileHover={{ y: -4, scale: 1.02, transition: { duration: 0.2 } }}
                className="bg-white p-5 rounded-2xl border border-outline-variant/20 shadow-sm flex items-center gap-4 cursor-default"
              >
                <div className="w-12 h-12 bg-primary-container text-primary rounded-xl flex items-center justify-center">
                  <span className="material-symbols-outlined">flight_takeoff</span>
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-bold text-primary">Tokyo Haneda (HND)</h4>
                    <span className="text-[9px] font-bold bg-secondary/15 text-secondary px-2 py-0.5 rounded">Confirmed</span>
                  </div>
                  <p className="text-[11px] text-on-surface-variant">Japan Airlines JL-42 • Oct 14 • 14:20 PM</p>
                </div>
              </motion.div>

              {/* Booking 2 */}
              <motion.div 
                variants={fadeInUp}
                whileHover={{ y: -4, scale: 1.02, transition: { duration: 0.2 } }}
                className="bg-white p-5 rounded-2xl border border-outline-variant/20 shadow-sm flex items-center gap-4 cursor-default"
              >
                <div className="w-12 h-12 bg-primary-container text-primary rounded-xl flex items-center justify-center">
                  <span className="material-symbols-outlined">hotel</span>
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-bold text-primary">Sowaka Ryokan, Kyoto</h4>
                    <span className="text-[9px] font-bold bg-secondary/15 text-secondary px-2 py-0.5 rounded">Confirmed</span>
                  </div>
                  <p className="text-[11px] text-on-surface-variant">3 Nights • Deluxe Ryokan Room • Oct 16 - 19</p>
                </div>
              </motion.div>
            </motion.div>
          </section>

        </main>
        
        <Footer />
      </div>
      <MobileBottomNav activeSegment="dashboard" />
    </div>
  );
}
