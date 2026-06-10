import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import * as dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is not defined in env');
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding Supabase database...');
  
  // 1. Clean existing records (using CASCADE truncation to clear tables in order)
  console.log('Clearing existing records...');
  try {
    await prisma.$executeRawUnsafe('TRUNCATE TABLE public.post_likes CASCADE;');
    await prisma.$executeRawUnsafe('TRUNCATE TABLE public.community_posts CASCADE;');
    await prisma.$executeRawUnsafe('TRUNCATE TABLE public.itinerary_items CASCADE;');
    await prisma.$executeRawUnsafe('TRUNCATE TABLE public.itinerary_days CASCADE;');
    await prisma.$executeRawUnsafe('TRUNCATE TABLE public.itineraries CASCADE;');
    await prisma.$executeRawUnsafe('TRUNCATE TABLE public.places CASCADE;');
    await prisma.$executeRawUnsafe('TRUNCATE TABLE public.profiles CASCADE;');
  } catch (err) {
    console.warn('Truncate failed (this is normal if tables do not exist yet):', err.message);
  }

  // 2. Insert Profile
  console.log('Seeding profiles...');
  await prisma.profile.create({
    data: {
      id: 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
      username: 'explorer_denil',
      fullName: 'Denil S.',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      exploredScore: 840,
      countriesVisited: ['Japan', 'Chile', 'Switzerland', 'Tanzania'],
    }
  });

  // 3. Insert Places using Raw SQL (due to PostGIS geography and pgvector vector Unsupported types)
  console.log('Seeding places with PostGIS coordinates and pgvector placeholders...');
  const zeroVector = '[' + new Array(1536).fill(0).join(',') + ']';
  
  const places = [
    {
      id: 'e1d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f', // Kinkaku-ji
      name: 'Kinkaku-ji (Golden Pavilion)',
      description: 'A stunning Zen temple in northern Kyoto whose top two floors are completely covered in gold leaf. It sits on the edge of a mirror-like pond.',
      category: 'culture',
      country: 'Japan',
      city: 'Kyoto',
      rating: 4.9,
      imageUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80',
      longitude: 135.7292,
      latitude: 35.0394,
    },
    {
      id: 'e2d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f', // Fushimi Inari
      name: 'Fushimi Inari-taisha Shrine',
      description: 'Famous for its path of over 10,000 vibrant orange Torii gates winding up the sacred Mount Inari, dedicated to the Shinto god of rice.',
      category: 'culture',
      country: 'Japan',
      city: 'Kyoto',
      rating: 4.8,
      imageUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80',
      longitude: 135.7727,
      latitude: 34.9671,
    },
    {
      id: 'e3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f', // Arashiyama
      name: 'Arashiyama Bamboo Grove',
      description: 'A mesmerizing forest path flanked by towering stalks of bright green bamboo that rustle softly in the wind, creating an otherworldly atmosphere.',
      category: 'nature',
      country: 'Japan',
      city: 'Kyoto',
      rating: 4.7,
      imageUrl: 'https://images.unsplash.com/photo-1528164344705-47542687000d?auto=format&fit=crop&w=800&q=80',
      longitude: 135.6720,
      latitude: 35.0156,
    },
    {
      id: 'e4d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f', // Gion
      name: 'Gion Geisha District',
      description: 'Kyoto\'s most famous geisha district, filled with historic wooden machiya merchant houses, tea shops, and exclusive traditional restaurants.',
      category: 'culture',
      country: 'Japan',
      city: 'Kyoto',
      rating: 4.6,
      imageUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80',
      longitude: 135.7759,
      latitude: 35.0037,
    },
    {
      id: 'e5d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f', // Kiyomizu-dera
      name: 'Kiyomizu-dera Temple',
      description: 'An ancient temple perched on Mount Otowa, famous for its massive wooden stage built entirely without nails, offering breathtaking views of Kyoto.',
      category: 'culture',
      country: 'Japan',
      city: 'Kyoto',
      rating: 4.9,
      imageUrl: 'https://images.unsplash.com/photo-1601042879364-f3947d3f9c16?auto=format&fit=crop&w=800&q=80',
      longitude: 135.7850,
      latitude: 34.9948,
    },
    {
      id: 'e6d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f', // Patagonia
      name: 'Base Las Torres',
      description: 'The iconic viewpoint in Torres del Paine National Park, Chilean Patagonia, featuring three towering granite peaks rising above an emerald lagoon.',
      category: 'adventure',
      country: 'Chile',
      city: 'Torres del Paine',
      rating: 4.8,
      imageUrl: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=800&q=80',
      longitude: -72.9869,
      latitude: -50.9423,
    },
    {
      id: 'e7d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f', // Zermatt
      name: 'Matterhorn Peak',
      description: 'The iconic, near-symmetrical pyramidal peak in the Zermatt region of Switzerland, offering luxury ski chalets, paragliding, and classic mountaineering.',
      category: 'luxury',
      country: 'Switzerland',
      city: 'Zermatt',
      rating: 4.9,
      imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80',
      longitude: 7.7491,
      latitude: 46.0207,
    },
    {
      id: 'e8d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f', // Serengeti
      name: 'Serengeti Savanna Safari',
      description: 'An vast open grassland plain in northern Tanzania famous for the annual wildebeest migration, lion prides, and endless photography opportunities.',
      category: 'adventure',
      country: 'Tanzania',
      city: 'Serengeti',
      rating: 4.9,
      imageUrl: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=800&q=80',
      longitude: 34.8333,
      latitude: -2.1500,
    },
  ];

  for (const p of places) {
    await prisma.$executeRawUnsafe(`
      INSERT INTO public.places (id, name, description, category, country, city, location, embedding, rating, image_url)
      VALUES (
        $1::uuid, 
        $2, 
        $3, 
        $4, 
        $5, 
        $6, 
        ST_SetSRID(ST_Point($7, $8), 4326)::geography, 
        $9::vector, 
        $10, 
        $11
      );
    `, p.id, p.name, p.description, p.category, p.country, p.city, p.longitude, p.latitude, zeroVector, p.rating, p.imageUrl);
  }

  // 4. Seed a default public itinerary
  console.log('Seeding public itineraries...');
  await prisma.itinerary.create({
    data: {
      id: 'd3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f', // Valid UUID
      userId: 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
      title: 'Kyoto Cultural Walk',
      description: '3-day exploration of Kyoto\'s ancient shrines, serene Zen temples, bamboo forests, and local artisan craft shops.',
      budget: 'moderate',
      duration: 3,
      difficulty: 'easy',
      tags: ['Culture', 'Photography', 'Temples'],
      isPublic: true,
      days: {
        create: [
          {
            dayNumber: 1,
            theme: 'Historic Shrines & Geisha Quarters',
            items: {
              create: [
                {
                  placeId: 'e2d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f', // Fushimi Inari
                  startTime: '08:00',
                  endTime: '11:00',
                  customTitle: 'Fushimi Inari Torii Gate Hike',
                  customNotes: 'Start early to avoid crowds. Take photos at the lower Senbon Torii loops.',
                  sequenceNumber: 0,
                },
                {
                  placeId: 'e4d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f', // Gion
                  startTime: '14:00',
                  endTime: '17:00',
                  customTitle: 'Gion Historic Tea House Walking Tour',
                  customNotes: 'Look for traditional architecture along Hanami-koji Street. Respect the local signs.',
                  transitMode: 'train',
                  transitDuration: 25,
                  sequenceNumber: 1,
                }
              ]
            }
          },
          {
            dayNumber: 2,
            theme: 'Golden Zen & Bamboo Canopies',
            items: {
              create: [
                {
                  placeId: 'e1d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f', // Golden Pavilion
                  startTime: '09:00',
                  endTime: '11:30',
                  customTitle: 'Kinkaku-ji (Golden Pavilion)',
                  customNotes: 'The morning sun hits the gold leaf perfectly. Great for photography reflections.',
                  transitMode: 'drive',
                  transitDuration: 30,
                  sequenceNumber: 0,
                },
                {
                  placeId: 'e3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f', // Arashiyama
                  startTime: '13:30',
                  endTime: '16:00',
                  customTitle: 'Arashiyama Bamboo Pathway Exploration',
                  customNotes: 'Listen to the rustling wind. Rental bicycles are available nearby.',
                  transitMode: 'train',
                  transitDuration: 40,
                  sequenceNumber: 1,
                }
              ]
            }
          }
        ]
      }
    }
  });

  // 5. Seed some community posts
  console.log('Seeding community feed posts...');
  await prisma.communityPost.create({
    data: {
      id: 'd1d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f', // Valid UUID
      userId: 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
      content: 'Golden Hour at Kinkaku-ji. The reflection on the pond was absolutely mesmerizing today! A must-visit when exploring Kyoto.',
      imageUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80',
      likesCount: 148,
    }
  });

  await prisma.communityPost.create({
    data: {
      id: 'd2d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f', // Valid UUID
      userId: 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
      content: 'Hiked up to Base Las Torres in Torres del Paine. Wind was crazy but the emerald lagoon under the three granite towers is something I will never forget!',
      imageUrl: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=80',
      likesCount: 322,
    }
  });

  console.log('Database seeded successfully!');
}

main()
  .catch(e => {
    console.error('Seeding encountered an error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
