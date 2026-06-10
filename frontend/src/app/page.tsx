'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import MobileBottomNav from '../components/MobileBottomNav';

export default function Home() {
  // Animation Variants
  const fadeInUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: 'easeOut' } },
  } as const;

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  } as const;

  const cardHover = {
    hover: {
      y: -8,
      scale: 1.02,
      transition: { duration: 0.3, ease: 'easeInOut' },
    },
  } as const;

  return (
    <div className="min-h-screen flex flex-col relative bg-background overflow-x-hidden pb-16 md:pb-0">
      <Navbar />

      {/* Global Ambient Glows */}
      <div className="fixed -top-[10%] -left-[10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-[140px] pointer-events-none animate-pulse"></div>
      <div className="fixed -bottom-[10%] -right-[10%] w-[50%] h-[50%] bg-secondary/5 rounded-full blur-[140px] pointer-events-none animate-pulse"></div>
      
      {/* Noise background texture */}
      <div className="noise" />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative min-h-screen flex items-center pt-20 px-6 md:px-12 overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img
              className="w-full h-full object-cover brightness-[0.85]"
              alt="TerraSeeker Alpine Lake and Peaks"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDKtihVe-pVop1nliqsp5OuRsbTdppM3WbeFclBiN2yClGBabbLLpUTy7S3UYPsSO7c_HJTQhCjpLxALVb6hSAdf6u5Ytxic6LoXD1eLG7n5-eLKuUiAZz-UHW35GSK7E-cE4BHwtZR0aeUiQ-Wy4zwcBwJ3a2iWig_uWUWCKyHtZyVpqLbMVzOUpGUen7wnnD4g_3WNLN34Un_eR52kegK8G_c2gPCBdGbT_aJYhT0udoBsvOeIx9ydIxfVkY-e4J2FgIHIzjx0NC0"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/40 to-transparent"></div>
          </div>
          
          <motion.div 
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="relative z-10 max-w-2xl"
          >
            <motion.div 
              variants={fadeInUp}
              className="inline-flex items-center gap-2 px-3 py-1 bg-secondary-container text-on-secondary-container rounded-full mb-6 shadow-sm"
            >
              <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
              <span className="text-xs font-semibold font-sans">Next-Gen AI Itineraries Now Live</span>
            </motion.div>
            
            <motion.h1 
              variants={fadeInUp}
              className="font-display text-4xl md:text-6xl font-extrabold mb-6 text-primary leading-tight"
            >
              Engineer Your Perfect <br />
              <span className="text-secondary">Global Discovery.</span>
            </motion.h1>
            
            <motion.p 
              variants={fadeInUp}
              className="font-sans text-lg text-on-surface-variant mb-8 max-w-lg"
            >
              TerraSeeker blends high-precision AI planning with a world-class exploration map. Discover hidden gems, optimize your route, and join a community of professional adventurers.
            </motion.p>
            
            <motion.div 
              variants={fadeInUp}
              className="flex flex-wrap gap-4"
            >
              <Link
                href="/explore"
                className="bg-primary text-white font-semibold px-8 py-4 rounded-xl hover:scale-[1.02] active:scale-95 transition-all shadow-lg text-center"
              >
                Start Exploring
              </Link>
              <Link
                href="/plan"
                className="bg-surface-container-high text-primary font-semibold px-8 py-4 rounded-xl hover:scale-[1.02] active:scale-95 border border-outline-variant transition-all text-center"
              >
                Plan My Trip
              </Link>
            </motion.div>
          </motion.div>

          {/* Floating Travel Stats */}
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="absolute right-12 bottom-24 hidden lg:block"
          >
            <div className="glass-card p-6 rounded-2xl shadow-lg border border-white/40 flex flex-col gap-4 w-72">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-white">
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
                    military_tech
                  </span>
                </div>
                <div>
                  <p className="text-xs text-on-surface-variant">Global Rank</p>
                  <p className="font-display font-semibold text-primary">Master Explorer</p>
                </div>
              </div>
              <div className="w-full bg-surface-container rounded-full h-2">
                <div className="bg-secondary h-2 rounded-full w-[72%]"></div>
              </div>
              <p className="text-[11px] font-semibold text-secondary text-right">72% of World Unlocked</p>
            </div>
          </motion.div>
        </section>

        {/* AI Planner Preview Section */}
        <section className="py-20 px-6 md:px-12 bg-surface-container-low">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl font-bold text-primary mb-2">Precision AI Planning</h2>
            <p className="text-sm text-on-surface-variant">Your personal concierge for the untamed world.</p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-7xl mx-auto">
            {/* AI Chat Sidebar */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              className="lg:col-span-4 glass-card rounded-2xl p-6 flex flex-col h-[500px] border border-outline-variant/30"
            >
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-outline-variant/20">
                <div className="w-10 h-10 bg-secondary-container rounded-xl flex items-center justify-center text-on-secondary-container">
                  <span className="material-symbols-outlined">smart_toy</span>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-primary">Terra AI</h4>
                  <p className="text-[9px] text-on-secondary-container uppercase font-bold tracking-wider">Assistant</p>
                </div>
              </div>
              
              <div className="flex-1 space-y-4 overflow-y-auto mb-4 no-scrollbar">
                <div className="bg-surface-container-high p-4 rounded-2xl rounded-tl-none max-w-[85%] text-sm">
                  I'm looking for a 5-day adventure in Patagonia focusing on photography and light hiking.
                </div>
                <div className="bg-secondary-container/30 p-4 rounded-2xl rounded-tr-none max-w-[85%] ml-auto text-on-secondary-container text-sm">
                  Excellent choice. I'm prioritizing the Torres del Paine 'O' circuit highlights with sunrise photo spots. Calculating logistics...
                </div>
                <div className="bg-secondary-container/30 p-4 rounded-2xl rounded-tr-none max-w-[85%] ml-auto text-on-secondary-container text-sm">
                  <div className="flex items-center gap-1 mb-1">
                    <span className="material-symbols-outlined text-[16px] text-secondary">check_circle</span>
                    <span className="text-xs font-semibold">Itinerary Generated</span>
                  </div>
                  I've mapped out Base Las Torres for Day 1. Weather forecast: Optimal clarity.
                </div>
              </div>
              
              <div className="relative">
                <input
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-full py-3 pl-4 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 outline-none"
                  placeholder="Refine your trip..."
                  type="text"
                />
                <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-primary cursor-pointer">
                  send
                </span>
              </div>
            </motion.div>

            {/* Trip Results Map/Detail */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              className="lg:col-span-8 bg-white rounded-2xl shadow-lg overflow-hidden border border-outline-variant/20 relative min-h-[500px]"
            >
              <div className="absolute inset-0 z-0">
                <img
                  className="w-full h-full object-cover"
                  alt="Patagonia Map"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBG77zLR1RycAsnO3SrEqL9VNAUmEIBpIzFMqK8zFvlu_HNwdySQ7WyqT0tJUUKq1pM0Jg9tMLTNDN5LMF26W-Zp3BbsTrONa4qaYIDbwy5T1RNni-DjTwyizbuyOHNeNhYPlSpHHkm_3WPqsk3Z0RRwmWMzlEihbg7TXeHo47znOk4Vs79_BA8mW1iHU1pFNdhJi1Os61NeMGprLvmt9oBy4ua8f957g6pJXx-ufLV7FBmma3zIXD0ZuEt_lNm3dYLiVUfHIi_Uoc7"
                />
                <div className="absolute inset-0 map-gradient"></div>
              </div>
              
              <div className="relative z-10 p-8 flex flex-col h-full justify-between min-h-[500px]">
                <div className="flex justify-between items-start">
                  <div className="bg-white/90 backdrop-blur-md p-4 rounded-xl shadow-sm border border-outline-variant/30">
                    <h3 className="font-display font-semibold text-lg text-primary">Patagonia Expedition</h3>
                    <div className="flex gap-2 mt-2">
                      <span className="text-[10px] font-semibold px-2.5 py-1 bg-surface-container text-on-surface-variant rounded-full uppercase">
                        5 Days
                      </span>
                      <span className="text-[10px] font-semibold px-2.5 py-1 bg-tertiary-container text-on-tertiary-container rounded-full uppercase">
                        Photography
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center text-primary hover:scale-105 active:scale-95 transition-transform">
                      <span className="material-symbols-outlined text-sm">share</span>
                    </button>
                    <button className="w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center text-primary hover:scale-105 active:scale-95 transition-transform">
                      <span className="material-symbols-outlined text-sm">bookmark</span>
                    </button>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-white/95 p-3 rounded-xl shadow-sm border-l-4 border-secondary">
                    <p className="text-[9px] font-semibold text-on-surface-variant uppercase">Day 1 Focus</p>
                    <p className="text-xs font-semibold text-primary">Base Las Torres</p>
                  </div>
                  <div className="bg-white/95 p-3 rounded-xl shadow-sm border-l-4 border-primary">
                    <p className="text-[9px] font-semibold text-on-surface-variant uppercase">Best Light</p>
                    <p className="text-xs font-semibold text-primary">06:14 AM</p>
                  </div>
                  <div className="bg-white/95 p-3 rounded-xl shadow-sm border-l-4 border-on-tertiary-container">
                    <p className="text-[9px] font-semibold text-on-surface-variant uppercase">Difficulty</p>
                    <p className="text-xs font-semibold text-primary">Moderate</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* World Map Legacy */}
        <section className="py-20 bg-primary text-white relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="font-display text-4xl font-extrabold mb-6 leading-tight">
                Your Map, <br />
                Your Legacy.
              </h2>
              <p className="text-on-primary-container text-base mb-8">
                TerraSeeker’s interactive world map isn’t just a tool—it’s your trophy room. Track every kilometer, color in territories as you conquer them, and see how you stack up against the global community.
              </p>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <span className="material-symbols-outlined text-secondary-container">explore_nearby</span>
                  <span className="text-sm font-semibold">195 Countries Integrated</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="material-symbols-outlined text-secondary-container">public</span>
                  <span className="text-sm font-semibold">Real-time Environmental Data</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="material-symbols-outlined text-secondary-container">layers</span>
                  <span className="text-sm font-semibold">Customizable Heatmaps</span>
                </div>
              </div>
            </div>
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-secondary to-secondary-container rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
              <div className="relative bg-primary-container rounded-2xl p-4 border border-outline-variant/10 overflow-hidden">
                <img
                  className="rounded-xl w-full h-[400px] object-cover"
                  alt="Stylized Exploration Map"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAa8D54UfOr_7OiP0bppn7Fu6diI24FIBKEz3yy7encbR1Owc8qc4tVmNyubZn7vKX7xGER_sMtc9LVXhp9Fs-O7ea1mcHEyhGn225__TcXE9h04YxFhh28OCORPXKHsXRPKWCvcgtMWEvBFxKFlOPy81hhBlRT7u9AqxRKaBsyCqfI0F2R9W_8l8ZSTloW5f7gsbIKrfBpJoSyhFbcB_FX2JUxizp_L6luCNiLzgl7snJ0vEWg2rvM6UyBU9jGz6FfxG1MBs91-o8B"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Bento Trending Discoveries */}
        <section className="py-20 px-6 md:px-12 max-w-7xl mx-auto">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="font-display text-3xl font-bold text-primary">Trending Discoveries</h2>
              <p className="text-sm text-on-surface-variant">Handpicked by our AI and community explorers.</p>
            </div>
            <Link
              href="/explore"
              className="text-primary font-bold flex items-center gap-1 hover:gap-2 transition-all text-sm"
            >
              View All <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          </div>
          
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-4 grid-rows-2 gap-4 h-auto md:h-[600px]"
          >
            {/* Kyoto Large Feature */}
            <motion.div 
              variants={fadeInUp}
              whileHover="hover"
              className="md:col-span-2 md:row-span-2 relative rounded-3xl overflow-hidden group cursor-pointer h-[350px] md:h-full shadow-md"
            >
              <Link href="/destination/kyoto" className="block w-full h-full">
                <img
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  alt="Kyoto Autumn Temple"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuA98oXby4QgJgoUtFdGU1XAC1-uA-i7ovvnSFsvBSJXZSN7lMIkdxl5QNr1uAWKHoK9VXJ7GHa6QIaYVwECEJv-flecnl57MxtgKANMXNA-J4No-ncFf89jGimPkk4gpxNqpnONImOaCUNatMZWSx3SgdggpMg_FwKsMRqkrJP2-IrzoUybNYxP9Qy5QdCUhtIlNFONmgmbhG8lWgPydNdmqrllHNLIMrafJKM2R9m0PMWj8Ig9DOigoPBbI5CztwHnTlC4yeflLcq7"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent"></div>
                <div className="absolute bottom-6 left-6">
                  <span className="text-[10px] font-semibold bg-secondary px-2.5 py-1 rounded-full text-white mb-2 inline-block">
                    Trending
                  </span>
                  <h3 className="font-display text-2xl font-bold text-white">Kyoto, Japan</h3>
                  <p className="text-white/80 text-sm mt-1">The intersection of ancient tradition and AI-guided efficiency.</p>
                </div>
              </Link>
            </motion.div>

            {/* Iceland */}
            <motion.div 
              variants={fadeInUp}
              whileHover={cardHover.hover}
              className="relative rounded-3xl overflow-hidden group cursor-pointer h-[200px] md:h-full shadow-md"
            >
              <img
                className="w-full h-full object-cover"
                alt="Iceland Black Sand Beach"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuANt486vh52Av-l7DVP9iYNWS4MKMQWGE2o_mJ9H06NzYgSIQfrtsxpLIhvP8W6VNaQaegVqKtzCPG7cOo2kRDobhGFSfgC8WGomdFhVE9MAEEGd3dkRsZjXyI_rJjnjE-DLSPtMAVz6WsO3Qj4D5u2cEn3SOUY6mw2vkPcN1PK8XkklM3YtGHyc9KSc7u2hVWyAau_gUMQ4K-FoR_zHgh_-ui52JxDJwfpLNaWrU6QLT_04ERSozyKeJyWznvFww6hXzIkTt3XDlR9"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent"></div>
              <div className="absolute bottom-4 left-4">
                <h4 className="font-display font-semibold text-white text-md">Vik, Iceland</h4>
              </div>
            </motion.div>

            {/* Zermatt */}
            <motion.div 
              variants={fadeInUp}
              whileHover={cardHover.hover}
              className="relative rounded-3xl overflow-hidden group cursor-pointer h-[200px] md:h-full shadow-md"
            >
              <img
                className="w-full h-full object-cover"
                alt="Matterhorn Peak Switzerland"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCsTS5VWkMyabvAPh7m-MESx_-eDuMCY5goEcS6PtEHzJ6u1QCrx4nu7nfd1ZnomhYI4x3WgKqsVIz9IyL9uuswiZ1jKdlPimw0YPqEPzMKbtAD0cpoout9BkOubolaZU_s7ZCu0ZeIeLrXOx8Rqpvwg6EGi0_VpUxlDKWI9VZghKtpMgZ54FU96wAgdyZ7pl2Jf-Dn2Gy7sRhzqbDxZh3nXTjRczZL8VEC-zev3Xs1ooPGsZNwR76vnyPfex2vnHG-O2j1WeIvmGq5"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent"></div>
              <div className="absolute bottom-4 left-4">
                <h4 className="font-display font-semibold text-white text-md">Zermatt, CH</h4>
              </div>
            </motion.div>

            {/* Serengeti */}
            <motion.div 
              variants={fadeInUp}
              whileHover={cardHover.hover}
              className="md:col-span-2 relative rounded-3xl overflow-hidden group cursor-pointer h-[200px] md:h-full shadow-md"
            >
              <img
                className="w-full h-full object-cover"
                alt="African Savanna Sunset"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDZxaQlpYastaKWSZLBOkX2773ndHpHYKMMxe1vVcrN6rzV80qmqPZGOQJEIKoSvayWrGcfJF5IHp1sInwIw4kERV0R9l9XHFgqy3q8JBBGT_-ua1rsvfC3wVseOA_lepw66MD9LxH2v-rQ2KDvH65VO9VH1Vb9_9vH5mDKGkZaIeoBjvScu1eZaI-s3foFFhrwsnnmjtQFhF6bduiUWwzgYO_hPZxmkMIGMghaHxZuSbRHT5mtEDWcGwjvRHqgFfzJ0tkB65mEPg2h"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent"></div>
              <div className="absolute bottom-4 left-4">
                <h4 className="font-display font-semibold text-white">Serengeti, TZ</h4>
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* Testimonials */}
        <section className="py-20 bg-surface">
          <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="space-y-6">
              <h2 className="font-display text-3xl font-bold text-primary">Why Pros Choose <br />TerraSeeker</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <motion.div 
                  whileHover={{ scale: 1.03 }}
                  className="p-6 bg-white rounded-2xl shadow-sm border border-outline-variant/20 cursor-default"
                >
                  <span className="material-symbols-outlined text-secondary mb-3">travel_explore</span>
                  <h4 className="text-sm font-semibold text-primary mb-1">Advanced Logistics</h4>
                  <p className="text-xs text-on-surface-variant">Real-time transit and weather integration for unpredictable terrains.</p>
                </motion.div>
                <motion.div 
                  whileHover={{ scale: 1.03 }}
                  className="p-6 bg-white rounded-2xl shadow-sm border border-outline-variant/20 cursor-default"
                >
                  <span className="material-symbols-outlined text-secondary mb-3">cloud_sync</span>
                  <h4 className="text-sm font-semibold text-primary mb-1">Offline Access</h4>
                  <p className="text-xs text-on-surface-variant">Sync entire maps and AI routes for when you're off the grid.</p>
                </motion.div>
              </div>
            </div>
            
            <div className="bg-primary p-8 rounded-3xl flex flex-col justify-center relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <span className="material-symbols-outlined text-[100px]">format_quote</span>
              </div>
              <p className="font-display italic text-white text-base md:text-lg mb-6 relative z-10">
                "TerraSeeker isn't just a travel app; it's a mission control for my life on the road. The AI predicted a rail strike in France and re-routed me to a hidden village in the Pyrenees I never would have found otherwise."
              </p>
              <div className="flex items-center gap-4 relative z-10">
                <div className="w-12 h-12 rounded-full border-2 border-secondary overflow-hidden">
                  <img
                    className="w-full h-full object-cover"
                    alt="Julian Vance CDO"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuBMqhoQ273pN6Q52qiFRI2N3CPqgkaaOOM2K2e5MKGR11acSk-8bHp4w9Iwo79lexl_ICBHS7jsMOSvGdVOevYqAEnIMwOhTfZccKDEhL6Ix_qq7hTdXDXDpoepIJpewd07OaJ1-WC0PVDtCjHn12ZdbpDA-iSUFQK_LDkAsIaQp9P8rvAjst0C942SmROL7MaBX0jeLZrTiIo1du4zobLMoEsUaZSLm-Qy6_DUZXOIAerAxBWlOww8fn3BB-joQ1NFeDwbExinxHyS"
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Julian Vance</p>
                  <p className="text-xs text-on-primary-container">Chief Discovery Officer, Horizon Media</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <MobileBottomNav activeSegment="home" />
    </div>
  );
}
