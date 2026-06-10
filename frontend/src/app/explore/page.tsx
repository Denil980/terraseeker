'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import Navbar from '../../components/Navbar';
import SideNav from '../../components/SideNav';
import MobileBottomNav from '../../components/MobileBottomNav';
import Footer from '../../components/Footer';

interface Place {
  id: string;
  name: string;
  description: string;
  category: string;
  country: string;
  city: string;
  rating: number;
  imageUrl: string;
}

export default function Explore() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Place[]>([]);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // Animation variants
  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } }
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

  // Seeded default destinations to display immediately
  const defaultGems: Place[] = [
    {
      id: 'faroe',
      name: 'Gásadalur, Faroe Islands',
      description: 'A remote paradise featuring the famous Múlafossur Waterfall and dramatic sea cliffs.',
      category: 'nature',
      country: 'Faroe Islands',
      city: 'Gásadalur',
      rating: 4.8,
      imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDVDvyWNIkJqSRpm9W1nBLDl-fTVGh9EfNqPcN0Zd5K2ww5dmgPw_19c37aUQhUdRm9ShJs0_hkVjLFs4IiV1MAHCII1MznwRxod6paaDOdD3iFA0X3N2LyX-aAsSBkx0NiQUXOEIMuXZmZUCPD1f9fkgeeE2CyNDyVvT_Qq6q51hkWVwZetGm_SNaWdSiZpM6-wZbZOPbcrfMqQL4zULPwvmr72b236gm0vFj8u6VgJjo1oTrEMFOOgIEJBhZDibaOJV-T5Xx8Gtw6',
    },
    {
      id: 'italy',
      name: 'Lake Sorapis, Italy',
      description: 'A challenging hike rewarding you with the most turquoise waters in the Italian Alps.',
      category: 'adventure',
      country: 'Italy',
      city: 'Cortina d\'Ampezzo',
      rating: 4.9,
      imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDgm8moUv0sQB56kjJjpsgUHdGvg29gu9gBuM5_KwC6Mkh6CAbYFhIdlEpiBtdPJtMTj4MzLaPyep2J-XjH7oQcUW6zqEcSxIKiy2tOmw-AIqabvKAFGwJ9VFp-utz6vmlT8fXZUQfmK4Eeku96eOYaR8xhSFayVEI1zHw1Fn4PKr2MFcWiAE_RAH4RmbTtwMIBb9cun4MtuvrgxpJuc27-fmJt4tbwCcWyId8DmRljksRKIaYUzEP_8j-VvtfYrxYyZrCBxvwXLyp9',
    },
    {
      id: 'japan',
      name: 'Yakushima Forest, Japan',
      description: 'The ancient mossy forests that inspired Studio Ghibli\'s Princess Mononoke.',
      category: 'nature',
      country: 'Japan',
      city: 'Yakushima',
      rating: 4.7,
      imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC2CMROBybfGQg1rSzUBHnzUxwl2nEfC_ktAP6PI5vofA5GHQPpJ3AlHZwiUtoGI9OT9gp42XuTyXwCkw4n6GzgBcDpkMJ3Yw7R3QgY0Xoq_h22GdI7FtpW3JzA5pyUzhF7werhH5BCiilDq3e23vPFL5D_e6kL83UDAKkxvu7HV7HHM-4RBsX8ZAu1Pgy5xbM63t5MT1FZnpig-WgZnUVIlwWbPeaNGalW1W-QD-_0noVBkugMvqCl3adw8ohyK2IhCP7RZNBMWm9p',
    },
  ];

  // Perform client-side / backend search trigger
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`http://localhost:3001/api/ai/search-places?q=${encodeURIComponent(searchQuery)}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data);
        }
      } catch (err) {
        console.warn('Search API fallback in offline mode:', err instanceof Error ? err.message : String(err));
        // Mock filter on search query in local sandbox
        const filtered = defaultGems.filter(
          gem => gem.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                 gem.description.toLowerCase().includes(searchQuery.toLowerCase())
        );
        setSearchResults(filtered);
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  const toggleFilter = (filter: string) => {
    setActiveFilters(prev => 
      prev.includes(filter) ? prev.filter(f => f !== filter) : [...prev, filter]
    );
  };

  return (
    <div className="min-h-screen flex flex-col relative bg-surface overflow-x-hidden pb-16 md:pb-0">
      <Navbar />
      <SideNav activeSegment="explore" />

      {/* Main Container adjusting for SideNav width on desktop */}
      <div className="flex-1 md:pl-72 pt-20">
        <main className="px-6 md:px-12 py-10 space-y-16 max-w-7xl mx-auto">
          
          {/* Search & Filter Section */}
          <section className="pt-4 max-w-3xl mx-auto space-y-6">
            <div className="flex flex-col gap-2 text-center">
              <h1 className="font-display text-3xl md:text-4xl font-extrabold text-primary">Explore Destinations</h1>
              <p className="text-sm text-on-surface-variant">Find hidden gems, local secrets, and AI-planned itineraries.</p>
            </div>
            <div className="flex flex-col gap-4">
              <div className="relative w-full">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline">
                  search
                </span>
                <input
                  className="w-full bg-surface-container-low border border-outline-variant rounded-full py-4 pl-12 pr-6 focus:ring-2 focus:ring-primary focus:border-transparent outline-none shadow-sm transition-all text-sm font-sans"
                  placeholder="Where do you want to explore?"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  type="text"
                />
              </div>
              
              <motion.div 
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="flex flex-wrap justify-center gap-2 mt-2"
              >
                {['Budget', 'Duration', 'Adventure', 'Culture', 'Nature'].map((filter) => {
                  const isActive = activeFilters.includes(filter);
                  return (
                    <motion.button
                      variants={fadeInUp}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      key={filter}
                      onClick={() => toggleFilter(filter)}
                      className={`flex items-center gap-1 px-4 py-2 rounded-xl border border-outline-variant/50 transition-all text-xs font-semibold cursor-pointer ${
                        isActive
                          ? 'bg-primary text-white border-primary'
                          : 'bg-surface-container hover:bg-surface-container-high text-on-surface'
                      }`}
                    >
                      {filter}
                      <span className="material-symbols-outlined text-xs">
                        {isActive ? 'check' : 'expand_more'}
                      </span>
                    </motion.button>
                  );
                })}
              </motion.div>
            </div>
          </section>

          {/* Conditional Search Results display */}
          {searchQuery.trim().length >= 2 && (
            <section className="space-y-6">
              <h2 className="font-display text-2xl font-bold text-primary">
                {loading ? 'Searching...' : `Search Results for "${searchQuery}"`}
              </h2>
              {searchResults.length === 0 && !loading ? (
                <p className="text-sm text-on-surface-variant">No matching spots found. Try searching for "Kyoto" or "Faroe".</p>
              ) : (
                <motion.div 
                  variants={staggerContainer}
                  initial="hidden"
                  animate="visible"
                  className="grid grid-cols-1 md:grid-cols-3 gap-6"
                >
                  {searchResults.map((gem) => (
                    <motion.div 
                      key={gem.id} 
                      variants={fadeInUp}
                      whileHover={{ y: -6, scale: 1.01, transition: { duration: 0.2 } }}
                      className="group bg-surface-container-low rounded-2xl overflow-hidden border border-outline-variant/30 hover:shadow-lg transition-all"
                    >
                      <div className="relative h-48 overflow-hidden bg-surface-dim">
                        {gem.imageUrl && (
                          <img
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            alt={gem.name}
                            src={gem.imageUrl}
                          />
                        )}
                        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur rounded-lg px-2.5 py-1 flex items-center gap-1 shadow-sm">
                          <span className="material-symbols-outlined text-tertiary text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                            star
                          </span>
                          <span className="text-xs font-semibold text-on-surface">{Number(gem.rating).toFixed(1)}</span>
                        </div>
                      </div>
                      <div className="p-5 space-y-3">
                        <h3 className="font-display font-semibold text-md text-primary">{gem.name}</h3>
                        <p className="text-xs text-on-surface-variant line-clamp-2">{gem.description}</p>
                        <div className="flex gap-2 pt-2">
                          <Link href="/plan" className="flex-1 text-center py-2.5 bg-primary text-white rounded-lg text-xs font-semibold hover:scale-[1.02] active:scale-95 transition-transform">
                            Plan Trip
                          </Link>
                          <Link href={`/destination/${gem.id}`} className="px-4 py-2.5 border border-outline-variant text-primary rounded-lg text-xs font-semibold hover:bg-surface-container-high transition-all">
                            Details
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </section>
          )}

          {/* Trending Destinations Hero Slider */}
          <motion.section 
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.8 }}
            className="relative overflow-hidden rounded-3xl h-[500px] shadow-lg group"
          >
            <div className="absolute inset-0 transition-transform duration-700 hover:scale-105">
              <img
                className="w-full h-full object-cover"
                alt="Bora Bora Lagoon Escape"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAb4_FDjfU1RIxUDrAt8oBrumHxQLENnyYPwFFV6JuF_ngwvW9ZwdWT8GAiHllOCze-gc_DTPfmcM6gWJWiSoZD38JQA0gzlcfMusPyzFdvgMzAAeufOX-Q1F7TWGb_xmCYX_2qFRWRg5W0mKw7LZJAujYgJSd7p6J5pk79tgMT0gMuHydk0DVVPj0aLk2IaKlvJ-ff4b34JAb26VxVWZkhO-dS7C0IfCJ9PPzmxMvHQmA5IXvW7FfBlLWb0TxvE59qNs-0GfLpsoUX"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/85 via-transparent to-transparent"></div>
            </div>
            
            <div className="absolute bottom-0 left-0 p-8 w-full md:w-2/3 lg:w-1/2 flex flex-col gap-3">
              <span className="px-3 py-1 bg-secondary-container text-on-secondary-container w-fit rounded-full text-[10px] font-bold uppercase tracking-wider">
                Trending Now
              </span>
              <h2 className="text-white font-display text-4xl font-extrabold">Bora Bora Escape</h2>
              <p className="text-white/95 text-sm leading-relaxed">
                Experience the ultimate overwater luxury and crystal clear lagoons. AI-generated itineraries starting from $2,400.
              </p>
              <div className="flex gap-4 mt-4">
                <Link
                  href="/plan"
                  className="px-6 py-3 bg-white text-primary rounded-xl text-xs font-bold hover:scale-105 active:scale-95 transition-all text-center"
                >
                  Explore Plans
                </Link>
                <button className="p-3 border border-white/40 text-white rounded-xl hover:bg-white/10 transition-all flex items-center justify-center cursor-pointer">
                  <span className="material-symbols-outlined text-sm">favorite</span>
                </button>
              </div>
            </div>
          </motion.section>

          {/* Hidden Gems Section */}
          <section className="space-y-6">
            <div className="flex justify-between items-end">
              <div>
                <h2 className="font-display text-2xl font-bold text-primary">Hidden Gems</h2>
                <p className="text-xs text-on-surface-variant">Destinations off the beaten path, hand-picked by our AI.</p>
              </div>
              <Link
                href="/explore"
                className="text-primary font-semibold text-xs flex items-center gap-1 hover:gap-2 transition-all"
              >
                View All <span className="material-symbols-outlined text-xs">arrow_right_alt</span>
              </Link>
            </div>
            
            <motion.div 
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              {defaultGems.map((gem) => (
                <motion.div 
                  key={gem.id} 
                  variants={fadeInUp}
                  whileHover={{ y: -6, scale: 1.01, transition: { duration: 0.2 } }}
                  className="group bg-surface-container-low rounded-2xl overflow-hidden border border-outline-variant/30 hover:shadow-lg transition-all"
                >
                  <div className="relative h-56 overflow-hidden">
                    <img
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      alt={gem.name}
                      src={gem.imageUrl}
                    />
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur rounded-lg px-2.5 py-1 flex items-center gap-1 shadow-sm">
                      <span className="material-symbols-outlined text-tertiary text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                        star
                      </span>
                      <span className="text-xs font-semibold text-on-surface">{gem.rating}</span>
                    </div>
                  </div>
                  <div className="p-5 space-y-3">
                    <h3 className="font-display font-semibold text-md text-primary">{gem.name}</h3>
                    <p className="text-xs text-on-surface-variant line-clamp-2">{gem.description}</p>
                    <div className="flex gap-2 pt-2">
                      <Link href="/plan" className="flex-1 text-center py-2.5 bg-primary text-white rounded-lg text-xs font-semibold hover:scale-[1.02] active:scale-95 transition-transform">
                        Plan Trip
                      </Link>
                      <Link href="/destination/kyoto" className="px-4 py-2.5 border border-outline-variant text-primary rounded-lg text-xs font-semibold hover:bg-surface-container-high transition-all">
                        View Details
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </section>

          {/* Local Experiences Bento Grid */}
          <section className="space-y-6">
            <div className="flex flex-col">
              <h2 className="font-display text-2xl font-bold text-primary">Local Experiences</h2>
              <p className="text-xs text-on-surface-variant">Immersive cultural activities designed by locals.</p>
            </div>
            
            <motion.div 
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              className="grid grid-cols-1 md:grid-cols-4 grid-rows-2 gap-4 h-auto md:h-[600px]"
            >
              {/* Large Feature */}
              <motion.div 
                variants={fadeInUp}
                whileHover={{ y: -6, scale: 1.01, transition: { duration: 0.2 } }}
                className="md:col-span-2 md:row-span-2 relative rounded-3xl overflow-hidden group min-h-[300px] shadow-sm hover:shadow-md transition-shadow"
              >
                <img
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  alt="Moroccan Pottery Workshop"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCvfN_UNj58MuXUWvFTsDkeUHT2gPUHUj2vUFzF9RHEtAQIHjJx3QSLPVDZyHSwqhYmD-IbzqCzo1No4z1vQRr9zwMYj97GgItWE7WMn5739TPzuyhNKjIlFtqr9sYwwqyZRJkLLKIi_zOVqUamDM2Nx-K6TUMQ5-vAuYmW2oLMbpFf8N2YDA9LvDULyFuoqf8zyrgJmCblR4AW17CzvY7D8UklG2mwJwQGqX_x1kxERrVhB9uHuFtEiaGDtomfgIE1hmSY9_0jobbq"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex flex-col justify-end p-6">
                  <span className="text-secondary-container text-xs font-semibold uppercase tracking-wider mb-1">
                    Culture
                  </span>
                  <h4 className="text-white font-display text-xl font-bold">Artisan Pottery in Fes</h4>
                  <p className="text-white/80 text-xs mt-1 max-w-sm">
                    Learn the 1000-year-old art of zellige tiles from master craftsmen.
                  </p>
                </div>
              </motion.div>

              {/* Tuscan Cooking */}
              <motion.div 
                variants={fadeInUp}
                whileHover={{ y: -6, scale: 1.01, transition: { duration: 0.2 } }}
                className="md:col-span-2 relative rounded-3xl overflow-hidden group min-h-[180px] shadow-sm hover:shadow-md transition-shadow"
              >
                <img
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  alt="Tuscan Cooking Class"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuA6nVEIRSVxGv57vJQ05eWGWL8xltAK-9i2tUf_1_Rc1uZ26nFpXgcbjGT9O1GFfHTYKpW86rg3Ph1E0tHvzzfw3bk5ShwH4VybCUWxJVE5yH-G_7yBqZd1M-mU3KBziRAfxk1eijMnBBQEduy8IXrnIlUOdBEIVoQl8pKsyFKvholtpM1CVBL9OwaP6ySolgWREBejG0ylzuwk8jI23bFkI6DP-kc1TMDb-mS95MDgdwlZThtYJCIgzh9QKRcxjWswwo2rUjFgbUmg"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex flex-col justify-end p-6">
                  <h4 className="text-white font-display text-md font-bold">Tuscan Cooking Masterclass</h4>
                  <p className="text-white/80 text-xs">4.9/5 • 220 Reviews</p>
                </div>
              </motion.div>

              {/* Alpine Trekking */}
              <motion.div 
                variants={fadeInUp}
                whileHover={{ y: -6, scale: 1.01, transition: { duration: 0.2 } }}
                className="relative rounded-3xl overflow-hidden group min-h-[180px] shadow-sm hover:shadow-md transition-shadow"
              >
                <img
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  alt="Swiss Alpine Hiking"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCq-33HQq8fnl0rJ1iBc6yYuWEyRtcKdygRZ6QIu05bL0u55rwyC3vQk9nOXYa6nP0dlU_diz3gS5WneYTtz3Lb1DBw22LV6TUTLKCBudK3U44LP8JvAFb1h72TdTYVGqZZmOJ9a4i5e_urutW9urbjSKbb5tJwwtTqSq2qqnkB5G0dnSDblBLCJToKtipejyJpQWNGWi2tmsGzFaHcRl7M1GscQENOlQd765dGFN3rNVPuy_3JJQ2J93ui9dqG7rU-drc94ibTbwcn"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex flex-col justify-end p-4">
                  <h4 className="text-white font-display text-xs font-bold">Alpine Trekking</h4>
                </div>
              </motion.div>

              {/* Surf Retreat */}
              <motion.div 
                variants={fadeInUp}
                whileHover={{ y: -6, scale: 1.01, transition: { duration: 0.2 } }}
                className="relative rounded-3xl overflow-hidden group min-h-[180px] shadow-sm hover:shadow-md transition-shadow"
              >
                <img
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  alt="Wild Surf Retreat Canada"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBN22XYmqiYFXaDOumx_cwEd0uRF5RBfekJco1sP0oWTqr3QqIw3rr-7DJO6nYBiRoqSToNcaFgUwPySj0UN5X5TZC9IOAYyE8iViGKkKiSNcO1fzhvqJMci4S9cHXNHjFbG0yTMJqbcpoV0-XqMhyFfa3aO8RkeXKRO5sSyEn1B4XHge_uKkQOv61LJBITyhYgJM-v8-Nvo0gQSQshTiBxnC_TyDiNwNMBCDk-fpzfnmgNfzB5jsVh5MHvoP3D8idIO1Nd3geDECFL"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex flex-col justify-end p-4">
                  <h4 className="text-white font-display text-xs font-bold">Wild Surf Retreats</h4>
                </div>
              </motion.div>
            </motion.div>
          </section>
          
        </main>
        
        <Footer />
      </div>
      <MobileBottomNav activeSegment="explore" />
    </div>
  );
}
