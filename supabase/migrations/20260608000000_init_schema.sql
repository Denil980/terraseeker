-- Enable Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";
CREATE EXTENSION IF NOT EXISTS "vector";

-- 1. Profiles Table (linked to Supabase Auth users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    explored_score INTEGER DEFAULT 0,
    countries_visited TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Places Table (Points of Interest with PostGIS Location and Embeddings)
CREATE TABLE IF NOT EXISTS public.places (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL, -- 'nature', 'culture', 'adventure', 'luxury', 'photography'
    country TEXT NOT NULL,
    city TEXT,
    location GEOGRAPHY(Point, 4326) NOT NULL, -- PostGIS coordinate (lng, lat)
    embedding vector(1536), -- 1536-dimensional embeddings for semantic search
    rating NUMERIC(3, 2) DEFAULT 5.0,
    image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Spatial and Vector Indexes
CREATE INDEX IF NOT EXISTS places_location_idx ON public.places USING GIST (location);
CREATE INDEX IF NOT EXISTS places_embedding_idx ON public.places USING hnsw (embedding vector_cosine_ops);

-- 3. Itineraries Table
CREATE TABLE IF NOT EXISTS public.itineraries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    budget TEXT, -- 'budget', 'moderate', 'luxury'
    duration INTEGER NOT NULL, -- number of days
    difficulty TEXT, -- 'easy', 'moderate', 'challenging'
    tags TEXT[] DEFAULT '{}',
    is_public BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Itinerary Days Table
CREATE TABLE IF NOT EXISTS public.itinerary_days (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    itinerary_id UUID REFERENCES public.itineraries(id) ON DELETE CASCADE,
    day_number INTEGER NOT NULL,
    theme TEXT, -- e.g. "Kyoto Autumn Temple Walk"
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Itinerary Items Table (Planned Stops and Transit)
CREATE TABLE IF NOT EXISTS public.itinerary_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    day_id UUID REFERENCES public.itinerary_days(id) ON DELETE CASCADE,
    place_id UUID REFERENCES public.places(id) ON DELETE SET NULL,
    start_time TIME NOT NULL,
    end_time TIME,
    custom_title TEXT,
    custom_notes TEXT,
    transit_mode TEXT, -- 'walk', 'train', 'drive', 'cycle'
    transit_duration INTEGER, -- transit time in minutes
    sequence_number INTEGER NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 6. Community Posts Table
CREATE TABLE IF NOT EXISTS public.community_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    content TEXT,
    image_url TEXT,
    likes_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 7. Post Likes Join Table (prevent multiple likes)
CREATE TABLE IF NOT EXISTS public.post_likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID REFERENCES public.community_posts(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE (post_id, user_id)
);
