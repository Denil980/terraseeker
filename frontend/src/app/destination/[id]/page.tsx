'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import Navbar from '../../../components/Navbar';
import SideNav from '../../../components/SideNav';
import MobileBottomNav from '../../../components/MobileBottomNav';
import Footer from '../../../components/Footer';

export default function DestinationDetail() {
  const params = useParams();
  const id = params.id as string;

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

  // Static Kyoto Details matching Stitch discover_kyoto screen
  const kyotoData = {
    title: 'Kyoto, Japan',
    subtitle: 'The intersection of ancient tradition and AI-guided efficiency.',
    heroImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA98oXby4QgJgoUtFdGU1XAC1-uA-i7ovvnSFsvBSJXZSN7lMIkdxl5QNr1uAWKHoK9VXJ7GHa6QIaYVwECEJv-flecnl57MxtgKANMXNA-J4No-ncFf89jGimPkk4gpxNqpnONImOaCUNatMZWSx3SgdggpMg_FwKsMRqkrJP2-IrzoUybNYxP9Qy5QdCUhtIlNFONmgmbhG8lWgPydNdmqrllHNLIMrafJKM2R9m0PMWj8Ig9DOigoPBbI5CztwHnTlC4yeflLcq7',
    description: 'Kyoto, once the capital of Japan, is a city on the island of Honshu. It is famous for its numerous classical Buddhist temples, as well as gardens, imperial palaces, Shinto shrines and traditional wooden houses. It is also known for formal traditions such as kaiseki dining, consisting of multiple courses of precise dishes, and geisha, female entertainers primarily found in the Gion district.',
    rating: 4.9,
    reviews: 1420,
    tags: ['Culture', 'Temples', 'Autumn Colours', 'Kaiseki Dining'],
    bentoCards: [
      {
        title: 'Kinkaku-ji (Golden Pavilion)',
        desc: 'A Zen temple covered in brilliant gold leaf, mirroring over a quiet pond.',
        icon: 'wb_sunny',
        type: 'Highlight'
      },
      {
        title: 'Fushimi Inari-taisha',
        desc: 'Famous paths winding through thousands of vermilion torii gates up Mount Inari.',
        icon: 'filter_hdr',
        type: 'Highlight'
      },
      {
        title: 'Zen Meditation & Tea',
        desc: 'Engage in private tea master ceremonies and temple garden meditation.',
        icon: 'emoji_nature',
        type: 'Experience'
      },
      {
        title: 'Gion District Walk',
        desc: 'Explore preserved wooden machiya merchant houses and spot geishas at dusk.',
        icon: 'nightlife',
        type: 'Culture'
      }
    ],
    transitTips: 'Kyoto is best navigated via bus networks and subway lines. For remote temples, cycling is highly recommended. Buy a ICOCA card for seamless transfers.',
    bestSeason: 'Autumn (October - November) for red maples, or Spring (April) for cherry blossoms.'
  };

  const isKyoto = id?.toLowerCase() === 'kyoto' || !id;
  const data = isKyoto ? kyotoData : {
    title: `${id?.charAt(0).toUpperCase()}${id?.slice(1)} Explorer`,
    subtitle: 'AI-discovered hotspots and pristine landscapes.',
    heroImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDKtihVe-pVop1nliqsp5OuRsbTdppM3WbeFclBiN2yClGBabbLLpUTy7S3UYPsSO7c_HJTQhCjpLxALVb6hSAdf6u5Ytxic6LoXD1eLG7n5-eLKuUiAZz-UHW35GSK7E-cE4BHwtZR0aeUiQ-Wy4zwcBwJ3a2iWig_uWUWCKyHtZyVpqLbMVzOUpGUen7wnnD4g_3WNLN34Un_eR52kegK8G_c2gPCBdGbT_aJYhT0udoBsvOeIx9ydIxfVkY-e4J2FgIHIzjx0NC0',
    description: `Explore the unique sights and attractions of ${id}. Generated using TerraSeeker semantic place indexing.`,
    rating: 4.8,
    reviews: 180,
    tags: ['Adventure', 'Nature', 'Local Secrets'],
    bentoCards: [
      { title: 'Local Viewpoints', desc: 'Top spots selected for clean photography windows.', icon: 'camera_alt', type: 'Highlight' },
      { title: 'Wild Trails', desc: 'Paths off the beaten grid for deep exploration.', icon: 'directions_walk', type: 'Adventure' }
    ],
    transitTips: 'Public transit is accessible. Car rentals recommended for distant sites.',
    bestSeason: 'Spring and Summer for hiking and outdoor safety.'
  };

  return (
    <div className="min-h-screen flex flex-col relative bg-surface overflow-x-hidden pb-16 md:pb-0">
      <Navbar />
      <SideNav activeSegment="explore" />

      {/* Main Content Page Container */}
      <div className="flex-1 md:pl-72 pt-20">
        <main className="px-6 md:px-12 py-10 space-y-12 max-w-7xl mx-auto">
          
          {/* Back link */}
          <Link
            href="/explore"
            className="inline-flex items-center gap-1 text-on-surface-variant hover:text-primary transition-colors text-xs font-semibold"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
            Back to Explore
          </Link>

          {/* Hero Banner Section */}
          <motion.section 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="relative h-[400px] rounded-3xl overflow-hidden shadow-lg"
          >
            <img
              className="w-full h-full object-cover"
              alt={data.title}
              src={data.heroImage}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent"></div>
            <div className="absolute bottom-8 left-8 right-8 flex flex-col md:flex-row md:justify-between md:items-end gap-4">
              <div className="space-y-2 max-w-xl">
                <div className="flex flex-wrap gap-2">
                  {data.tags.map((tag) => (
                    <span key={tag} className="text-[10px] font-bold bg-white/20 text-white backdrop-blur px-2.5 py-1 rounded-full uppercase">
                      {tag}
                    </span>
                  ))}
                </div>
                <h1 className="text-white font-display text-3xl md:text-4xl font-extrabold">{data.title}</h1>
                <p className="text-white/80 text-sm">{data.subtitle}</p>
              </div>

              <div className="bg-white/90 backdrop-blur px-4 py-3 rounded-2xl flex items-center gap-3 shadow-md shrink-0 w-fit">
                <div className="flex items-center gap-0.5">
                  <span className="material-symbols-outlined text-tertiary text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>
                    star
                  </span>
                  <span className="text-sm font-bold text-on-surface">{data.rating}</span>
                </div>
                <div className="w-[1px] h-8 bg-outline-variant/30"></div>
                <span className="text-[10px] font-semibold text-on-surface-variant uppercase">
                  {data.reviews} reviews
                </span>
              </div>
            </div>
          </motion.section>

          {/* Overview text */}
          <motion.section 
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5 }}
            className="bg-white p-6 md:p-8 rounded-3xl border border-outline-variant/20 shadow-sm space-y-4"
          >
            <h2 className="font-display text-xl font-bold text-primary">Overview</h2>
            <p className="text-xs text-on-surface-variant leading-relaxed">{data.description}</p>
          </motion.section>

          {/* Bento Grid layout */}
          <section className="space-y-6">
            <h2 className="font-display text-xl font-bold text-primary">Key Attractions & Local Secret Highlights</h2>
            <motion.div 
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {data.bentoCards.map((card, idx) => (
                <motion.div 
                  key={idx} 
                  variants={fadeInUp}
                  whileHover={{ y: -6, scale: 1.02, transition: { duration: 0.2 } }}
                  className="bg-surface-container-low p-6 rounded-2xl border border-outline-variant/20 shadow-sm hover:shadow-md transition-all flex flex-col gap-4 cursor-default"
                >
                  <div className="flex justify-between items-center">
                    <div className="w-10 h-10 bg-primary-container text-primary rounded-xl flex items-center justify-center">
                      <span className="material-symbols-outlined">{card.icon}</span>
                    </div>
                    <span className="text-[9px] font-bold bg-secondary-container text-on-secondary-container px-2 py-0.5 rounded uppercase">
                      {card.type}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-display font-semibold text-sm text-primary mb-1">{card.title}</h4>
                    <p className="text-xs text-on-surface-variant leading-relaxed">{card.desc}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </section>

          {/* Logistics and seasons card */}
          <motion.section 
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            <motion.div 
              variants={fadeInUp}
              whileHover={{ y: -4, scale: 1.01, transition: { duration: 0.2 } }}
              className="bg-white p-6 md:p-8 rounded-3xl border border-outline-variant/20 shadow-sm space-y-4 cursor-default"
            >
              <div className="flex items-center gap-2 text-primary">
                <span className="material-symbols-outlined">directions_bus</span>
                <h3 className="font-display font-bold text-sm">Transit & Navigation Logistics</h3>
              </div>
              <p className="text-xs text-on-surface-variant leading-relaxed">{data.transitTips}</p>
            </motion.div>
            
            <motion.div 
              variants={fadeInUp}
              whileHover={{ y: -4, scale: 1.01, transition: { duration: 0.2 } }}
              className="bg-white p-6 md:p-8 rounded-3xl border border-outline-variant/20 shadow-sm space-y-4 cursor-default"
            >
              <div className="flex items-center gap-2 text-primary">
                <span className="material-symbols-outlined">wb_sunny</span>
                <h3 className="font-display font-bold text-sm">Optimal Exploration Season</h3>
              </div>
              <p className="text-xs text-on-surface-variant leading-relaxed">{data.bestSeason}</p>
            </motion.div>
          </motion.section>

          {/* Plan CTA */}
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="bg-primary p-8 rounded-3xl text-center text-white space-y-4 shadow-lg"
          >
            <h2 className="font-display text-2xl font-extrabold">Ready to explore {data.title}?</h2>
            <p className="text-on-primary-container text-xs max-w-md mx-auto leading-relaxed">
              Generate a custom, high-fidelity daily travel plan utilizing our vector point routing algorithms now.
            </p>
            <Link
              href="/plan"
              className="inline-block py-3 px-8 bg-white text-primary font-bold rounded-xl text-xs hover:scale-105 active:scale-95 transition-all shadow-md text-center"
            >
              Plan with Terra AI
            </Link>
          </motion.section>

        </main>
        
        <Footer />
      </div>
      <MobileBottomNav activeSegment="explore" />
    </div>
  );
}
