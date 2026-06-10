import { SpatialPlace } from '../geo/geo.service';

export interface MockProfile {
  id: string;
  username: string;
  fullName: string | null;
  avatarUrl: string | null;
  exploredScore: number;
  countriesVisited: string[];
  createdAt: Date;
}

export interface MockPlace {
  id: string;
  name: string;
  description: string | null;
  category: string;
  country: string;
  city: string | null;
  rating: number;
  imageUrl: string | null;
  longitude: number;
  latitude: number;
}

export interface MockItineraryItem {
  id: string;
  dayId: string;
  placeId: string | null;
  place?: MockPlace | null;
  startTime: string;
  endTime: string | null;
  customTitle: string | null;
  customNotes: string | null;
  transitMode: string | null;
  transitDuration: number | null;
  sequenceNumber: number;
  createdAt: Date;
}

export interface MockItineraryDay {
  id: string;
  itineraryId: string;
  dayNumber: number;
  theme: string | null;
  items: MockItineraryItem[];
  createdAt: Date;
}

export interface MockItinerary {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  budget: string | null;
  duration: number;
  difficulty: string | null;
  tags: string[];
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
  days: MockItineraryDay[];
  profile?: {
    username: string;
    avatarUrl: string | null;
  };
  hotels?: any[];
  foodRecommendations?: any[];
  events?: any[];
  budgetBreakdown?: any;
}

export interface MockCommunityPost {
  id: string;
  userId: string;
  content: string | null;
  imageUrl: string | null;
  likesCount: number;
  createdAt: Date;
  profile?: {
    username: string;
    avatarUrl: string | null;
  };
  placeId?: string | null;
  place?: {
    name: string;
    city: string;
    country: string;
  } | null;
}

export interface MockComment {
  id: string;
  postId: string;
  userId: string;
  parentId: string | null;
  content: string;
  createdAt: Date;
  profile?: {
    username: string;
    avatarUrl: string | null;
  };
}

export interface MockMemory {
  id: string;
  userId: string;
  placeId: string;
  notes: string | null;
  rating: number;
  dateVisited: Date;
  budgetSpent: number | null;
  experience: string | null;
  photos: string[];
  videos: string[];
  createdAt: Date;
  updatedAt: Date;
}

export const mockMemories: MockMemory[] = [];
export const mockComments: MockComment[] = [
  {
    id: 'comment-1',
    postId: 'd1d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
    userId: 'user-charlie-uuid',
    parentId: null,
    content: 'Beautiful shot! I am planning to visit next month, any advice?',
    createdAt: new Date('2026-06-07T15:00:00Z'),
    profile: {
      username: 'nomad_charlie',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    },
  },
  {
    id: 'comment-2',
    postId: 'd1d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
    userId: 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
    parentId: 'comment-1',
    content: 'Try to get there right at opening (9:00 AM) to avoid the big crowds! The reflection is best in early morning light.',
    createdAt: new Date('2026-06-07T15:20:00Z'),
    profile: {
      username: 'explorer_denil',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    },
  },
];
export const mockFollows: { followerId: string; followingId: string }[] = [
  { followerId: 'user-charlie-uuid', followingId: 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f' },
  { followerId: 'user-alice-uuid', followingId: 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f' },
  { followerId: 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f', followingId: 'user-alice-uuid' },
];

// ----------------- SEED DATA -----------------

export const mockProfiles: MockProfile[] = [
  {
    id: 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
    username: 'explorer_denil',
    fullName: 'Denil S.',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    exploredScore: 840,
    countriesVisited: ['Japan', 'Chile', 'Switzerland', 'Tanzania', 'Iceland'],
    createdAt: new Date('2026-01-01T00:00:00Z'),
  },
  {
    id: 'user-charlie-uuid',
    username: 'nomad_charlie',
    fullName: 'Charlie West',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    exploredScore: 320,
    countriesVisited: ['Japan', 'Tanzania'],
    createdAt: new Date('2026-02-15T00:00:00Z'),
  },
  {
    id: 'user-alice-uuid',
    username: 'alpine_alice',
    fullName: 'Alice Miller',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    exploredScore: 560,
    countriesVisited: ['Switzerland', 'Chile', 'Iceland'],
    createdAt: new Date('2026-03-10T00:00:00Z'),
  },
];

export const mockPlaces: MockPlace[] = [
  {
    id: 'e1d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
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
    id: 'e2d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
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
    id: 'e3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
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
    id: 'e4d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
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
    id: 'e5d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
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
    id: 'e6d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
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
    id: 'e7d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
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
    id: 'e8d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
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

export const mockItineraries: MockItinerary[] = [
  {
    id: 'd3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
    userId: 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
    title: 'Kyoto Cultural Walk',
    description: '3-day exploration of Kyoto\'s ancient shrines, serene Zen temples, bamboo forests, and local artisan craft shops.',
    budget: 'moderate',
    duration: 3,
    difficulty: 'easy',
    tags: ['Culture', 'Photography', 'Temples'],
    isPublic: true,
    createdAt: new Date('2026-06-01T10:00:00Z'),
    updatedAt: new Date('2026-06-01T10:00:00Z'),
    profile: {
      username: 'explorer_denil',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    },
    days: [
      {
        id: 'day-1',
        itineraryId: 'd3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
        dayNumber: 1,
        theme: 'Historic Shrines & Geisha Quarters',
        createdAt: new Date(),
        items: [
          {
            id: 'item-1',
            dayId: 'day-1',
            placeId: 'e2d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
            place: mockPlaces.find(p => p.id === 'e2d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f'),
            startTime: '08:00',
            endTime: '11:00',
            customTitle: 'Fushimi Inari Torii Gate Hike',
            customNotes: 'Start early to avoid crowds. Take photos at the lower Senbon Torii loops.',
            transitMode: null,
            transitDuration: null,
            sequenceNumber: 0,
            createdAt: new Date(),
          },
          {
            id: 'item-2',
            dayId: 'day-1',
            placeId: 'e4d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
            place: mockPlaces.find(p => p.id === 'e4d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f'),
            startTime: '14:00',
            endTime: '17:00',
            customTitle: 'Gion Historic Tea House Walking Tour',
            customNotes: 'Look for traditional architecture along Hanami-koji Street. Respect the local signs.',
            transitMode: 'train',
            transitDuration: 25,
            sequenceNumber: 1,
            createdAt: new Date(),
          },
        ],
      },
      {
        id: 'day-2',
        itineraryId: 'd3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
        dayNumber: 2,
        theme: 'Golden Zen & Bamboo Canopies',
        createdAt: new Date(),
        items: [
          {
            id: 'item-3',
            dayId: 'day-2',
            placeId: 'e1d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
            place: mockPlaces.find(p => p.id === 'e1d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f'),
            startTime: '09:00',
            endTime: '11:30',
            customTitle: 'Kinkaku-ji (Golden Pavilion)',
            customNotes: 'The morning sun hits the gold leaf perfectly. Great for photography reflections.',
            transitMode: 'drive',
            transitDuration: 30,
            sequenceNumber: 0,
            createdAt: new Date(),
          },
          {
            id: 'item-4',
            dayId: 'day-2',
            placeId: 'e3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
            place: mockPlaces.find(p => p.id === 'e3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f'),
            startTime: '13:30',
            endTime: '16:00',
            customTitle: 'Arashiyama Bamboo Pathway Exploration',
            customNotes: 'Listen to the rustling wind. Rental bicycles are available nearby.',
            transitMode: 'train',
            transitDuration: 40,
            sequenceNumber: 1,
            createdAt: new Date(),
          },
        ],
      },
    ],
  },
];

export const mockPostLikes: { postId: string; userId: string }[] = [];

export const mockCommunityPosts: MockCommunityPost[] = [
  {
    id: 'd1d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
    userId: 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
    content: 'Golden Hour at Kinkaku-ji. The reflection on the pond was absolutely mesmerizing today! A must-visit when exploring Kyoto.',
    imageUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80',
    placeId: 'kyoto',
    place: {
      name: 'Kinkaku-ji (Golden Pavilion)',
      city: 'Kyoto',
      country: 'Japan',
    },
    likesCount: 148,
    createdAt: new Date('2026-06-07T14:23:00Z'),
    profile: {
      username: 'explorer_denil',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    },
  },
  {
    id: 'd2d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
    userId: 'user-alice-uuid',
    content: 'Hiked up to Base Las Torres in Torres del Paine. Wind was crazy but the emerald lagoon under the three granite towers is something I will never forget!',
    imageUrl: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=80',
    placeId: 'patagonia',
    place: {
      name: 'Base Las Torres',
      city: 'Torres del Paine',
      country: 'Chile',
    },
    likesCount: 322,
    createdAt: new Date('2026-06-05T09:15:00Z'),
    profile: {
      username: 'alpine_alice',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    },
  },
];

// ----------------- DB METHODS -----------------

// Helper to generate UUIDs
const generateUuid = () => Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

export const MockDb = {
  // --- ITINERARIES ---
  findItineraryUnique(id: string): MockItinerary | null {
    const it = mockItineraries.find(i => i.id === id);
    return it ? JSON.parse(JSON.stringify(it)) : null; // return copy
  },

  findItinerariesPublic(): MockItinerary[] {
    return JSON.parse(JSON.stringify(mockItineraries.filter(i => i.isPublic)));
  },

  findItinerariesByUserId(userId: string): MockItinerary[] {
    return JSON.parse(JSON.stringify(mockItineraries.filter(i => i.userId === userId)));
  },

  deleteItinerary(id: string, userId: string): boolean {
    const index = mockItineraries.findIndex(i => i.id === id);
    if (index === -1) return false;
    if (mockItineraries[index].userId !== userId) {
      throw new Error('Unauthorized deletion request');
    }
    mockItineraries.splice(index, 1);
    return true;
  },

  updateItineraryPublic(id: string, userId: string, isPublic: boolean): MockItinerary | null {
    const index = mockItineraries.findIndex(i => i.id === id);
    if (index === -1) return null;
    if (mockItineraries[index].userId !== userId) {
      throw new Error('Unauthorized share request');
    }
    mockItineraries[index].isPublic = isPublic;
    mockItineraries[index].updatedAt = new Date();
    return JSON.parse(JSON.stringify(mockItineraries[index]));
  },

  createItinerary(data: {
    userId: string;
    title: string;
    description?: string;
    budget?: string;
    difficulty?: string;
    duration: number;
    hotels?: any[];
    foodRecommendations?: any[];
    events?: any[];
    budgetBreakdown?: any;
    days: {
      dayNumber: number;
      theme: string;
      items: {
        startTime: string;
        endTime?: string | null;
        customTitle: string;
        customNotes: string;
        transitMode?: string | null;
        transitDuration?: number | null;
        placeId?: string | null;
      }[];
    }[];
  }): MockItinerary {
    const itineraryId = generateUuid();
    const newItinerary: MockItinerary = {
      id: itineraryId,
      userId: data.userId,
      title: data.title,
      description: data.description || null,
      budget: data.budget || 'moderate',
      duration: data.duration,
      difficulty: data.difficulty || 'moderate',
      tags: ['AI Plan', 'Custom'],
      isPublic: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      hotels: data.hotels || [],
      foodRecommendations: data.foodRecommendations || [],
      events: data.events || [],
      budgetBreakdown: data.budgetBreakdown || null,
      profile: {
        username: 'explorer_denil',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      },
      days: data.days.map(d => {
        const dayId = generateUuid();
        return {
          id: dayId,
          itineraryId,
          dayNumber: d.dayNumber,
          theme: d.theme,
          createdAt: new Date(),
          items: d.items.map((item, idx) => {
            const place = item.placeId ? mockPlaces.find(p => p.id === item.placeId) : null;
            return {
              id: generateUuid(),
              dayId,
              placeId: item.placeId || null,
              place: place || null,
              startTime: item.startTime,
              endTime: item.endTime || null,
              customTitle: item.customTitle,
              customNotes: item.customNotes,
              transitMode: item.transitMode || null,
              transitDuration: item.transitDuration || null,
              sequenceNumber: idx,
              createdAt: new Date(),
            };
          }),
        };
      }),
    };

    mockItineraries.push(newItinerary);
    return JSON.parse(JSON.stringify(newItinerary));
  },

  // --- COMMUNITY POSTS ---
  findCommunityPosts(): MockCommunityPost[] {
    const postsCopy = JSON.parse(JSON.stringify(mockCommunityPosts));
    postsCopy.forEach((post: any) => {
      if (post.placeId) {
        post.place = this.findPlaceById(post.placeId);
      }
    });
    return postsCopy.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  createCommunityPost(userId: string, content: string, imageUrl?: string, placeId?: string | null): MockCommunityPost {
    const profile = mockProfiles.find(p => p.id === userId) || mockProfiles[0];
    const newPost: MockCommunityPost = {
      id: generateUuid(),
      userId,
      content: content || null,
      imageUrl: imageUrl || null,
      placeId: placeId || null,
      likesCount: 0,
      createdAt: new Date(),
      profile: {
        username: profile.username,
        avatarUrl: profile.avatarUrl,
      },
    };
    if (placeId) {
      newPost.place = this.findPlaceById(placeId);
    }
    mockCommunityPosts.push(newPost);
    return JSON.parse(JSON.stringify(newPost));
  },

  // --- SOCIAL / FOLLOWS ---
  followUser(followerId: string, followingId: string): boolean {
    if (followerId === followingId) return false;
    const exists = mockFollows.some(f => f.followerId === followerId && f.followingId === followingId);
    if (!exists) {
      mockFollows.push({ followerId, followingId });
      return true;
    }
    return false;
  },

  unfollowUser(followerId: string, followingId: string): boolean {
    const idx = mockFollows.findIndex(f => f.followerId === followerId && f.followingId === followingId);
    if (idx !== -1) {
      mockFollows.splice(idx, 1);
      return true;
    }
    return false;
  },

  isFollowing(followerId: string, followingId: string): boolean {
    return mockFollows.some(f => f.followerId === followerId && f.followingId === followingId);
  },

  getFollowStats(userId: string): { followersCount: number; followingCount: number } {
    const followersCount = mockFollows.filter(f => f.followingId === userId).length;
    const followingCount = mockFollows.filter(f => f.followerId === userId).length;
    return { followersCount, followingCount };
  },

  // --- COMMENTS ---
  findCommentsByPostId(postId: string): MockComment[] {
    const comments = mockComments.filter(c => c.postId === postId);
    return JSON.parse(JSON.stringify(comments.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())));
  },

  createComment(postId: string, userId: string, content: string, parentId: string | null): MockComment {
    const profile = mockProfiles.find(p => p.id === userId) || mockProfiles[0];
    const newComment: MockComment = {
      id: generateUuid(),
      postId,
      userId,
      parentId: parentId || null,
      content,
      createdAt: new Date(),
      profile: {
        username: profile.username,
        avatarUrl: profile.avatarUrl,
      },
    };
    mockComments.push(newComment);
    return JSON.parse(JSON.stringify(newComment));
  },

  deleteComment(commentId: string, userId: string): boolean {
    const idx = mockComments.findIndex(c => c.id === commentId && c.userId === userId);
    if (idx !== -1) {
      mockComments.splice(idx, 1);
      return true;
    }
    return false;
  },

  // --- PROFILES / AUTH ---
  findProfileByUsername(username: string): MockProfile | null {
    const prof = mockProfiles.find(p => p.username.toLowerCase() === username.toLowerCase());
    return prof ? JSON.parse(JSON.stringify(prof)) : null;
  },

  findProfileById(id: string): MockProfile | null {
    const prof = mockProfiles.find(p => p.id === id);
    return prof ? JSON.parse(JSON.stringify(prof)) : null;
  },

  createProfile(data: {
    username: string;
    fullName?: string | null;
    avatarUrl?: string | null;
    countriesVisited?: string[];
  }): MockProfile {
    const newProfile: MockProfile = {
      id: generateUuid(),
      username: data.username,
      fullName: data.fullName || null,
      avatarUrl: data.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
      exploredScore: 0,
      countriesVisited: data.countriesVisited || [],
      createdAt: new Date(),
    };
    mockProfiles.push(newProfile);
    return JSON.parse(JSON.stringify(newProfile));
  },

  // --- MEMORIES ---
  findMemory(userId: string, placeId: string): MockMemory | null {
    const memory = mockMemories.find(m => m.userId === userId && m.placeId === placeId);
    return memory ? JSON.parse(JSON.stringify(memory)) : null;
  },

  findMemoriesByUserId(userId: string): MockMemory[] {
    return JSON.parse(JSON.stringify(mockMemories.filter(m => m.userId === userId)));
  },

  upsertMemory(userId: string, placeId: string, data: Partial<MockMemory>): MockMemory {
    let memory = mockMemories.find(m => m.userId === userId && m.placeId === placeId);
    if (memory) {
      if (data.notes !== undefined) memory.notes = data.notes;
      if (data.rating !== undefined) memory.rating = data.rating;
      if (data.dateVisited !== undefined) memory.dateVisited = new Date(data.dateVisited);
      if (data.budgetSpent !== undefined) memory.budgetSpent = data.budgetSpent !== null ? Number(data.budgetSpent) : null;
      if (data.experience !== undefined) memory.experience = data.experience;
      if (data.photos !== undefined) memory.photos = data.photos;
      if (data.videos !== undefined) memory.videos = data.videos;
      memory.updatedAt = new Date();
    } else {
      memory = {
        id: generateUuid(),
        userId,
        placeId,
        notes: data.notes || null,
        rating: data.rating !== undefined ? data.rating : 5,
        dateVisited: data.dateVisited ? new Date(data.dateVisited) : new Date(),
        budgetSpent: data.budgetSpent !== undefined && data.budgetSpent !== null ? Number(data.budgetSpent) : null,
        experience: data.experience || null,
        photos: data.photos || [],
        videos: data.videos || [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockMemories.push(memory);
    }
    return JSON.parse(JSON.stringify(memory));
  },

  findPlaceById(id: string): MockPlace | null {
    const place = mockPlaces.find(p => p.id === id);
    return place ? JSON.parse(JSON.stringify(place)) : null;
  },

  // --- DYNAMIC PLACES ---
  createPlace(data: {
    name: string;
    description?: string;
    category: string;
    country: string;
    city?: string;
    longitude: number;
    latitude: number;
    rating?: number;
  }): MockPlace {
    const newPlace: MockPlace = {
      id: generateUuid(),
      name: data.name,
      description: data.description || null,
      category: data.category,
      country: data.country,
      city: data.city || null,
      rating: data.rating || 4.5,
      imageUrl: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80',
      longitude: data.longitude,
      latitude: data.latitude,
    };
    mockPlaces.push(newPlace);
    return JSON.parse(JSON.stringify(newPlace));
  },

  toggleLikePost(postId: string, userId: string): number {
    const post = mockCommunityPosts.find(p => p.id === postId);
    if (!post) return 0;

    const likeIndex = mockPostLikes.findIndex(l => l.postId === postId && l.userId === userId);
    if (likeIndex === -1) {
      mockPostLikes.push({ postId, userId });
      post.likesCount += 1;
    } else {
      mockPostLikes.splice(likeIndex, 1);
      post.likesCount = Math.max(0, post.likesCount - 1);
    }
    return post.likesCount;
  },
};
