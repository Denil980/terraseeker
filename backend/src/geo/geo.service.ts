import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { mockPlaces } from '../prisma/mock-db';

export interface SpatialPlace {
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
  distance?: number;
}

// Haversine formula to compute distance in meters between two lat/lng coordinates
function getHaversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000; // Radius of Earth in meters
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

@Injectable()
export class GeoService {
  constructor(private prisma: PrismaService) {}

  /**
   * Find places within a specific radius using PostGIS ST_DWithin and ST_Distance
   */
  async findNearby(
    longitude: number,
    latitude: number,
    radiusInMeters: number,
    category?: string,
  ): Promise<SpatialPlace[]> {
    if (this.prisma.isMockMode) {
      const filtered = mockPlaces.filter(p => {
        const dist = getHaversineDistance(latitude, longitude, p.latitude, p.longitude);
        const matchesCategory = category ? p.category === category : true;
        return dist <= radiusInMeters && matchesCategory;
      });

      return filtered.map(p => ({
        id: p.id,
        name: p.name,
        description: p.description,
        category: p.category,
        country: p.country,
        city: p.city,
        rating: p.rating,
        imageUrl: p.imageUrl,
        longitude: p.longitude,
        latitude: p.latitude,
        distance: Math.round(getHaversineDistance(latitude, longitude, p.latitude, p.longitude)),
      })).sort((a, b) => (a.distance || 0) - (b.distance || 0));
    }

    let queryResult: any[];

    if (category) {
      queryResult = await this.prisma.$queryRaw`
        SELECT 
          id, 
          name, 
          description, 
          category, 
          country, 
          city, 
          rating::float as rating, 
          image_url as "imageUrl",
          ST_X(location::geometry) as longitude, 
          ST_Y(location::geometry) as latitude,
          ST_Distance(location, ST_SetSRID(ST_Point(${longitude}, ${latitude}), 4326)::geography) as distance
        FROM public.places
        WHERE 
          category = ${category} AND
          ST_DWithin(location, ST_SetSRID(ST_Point(${longitude}, ${latitude}), 4326)::geography, ${radiusInMeters})
        ORDER BY distance ASC;
      `;
    } else {
      queryResult = await this.prisma.$queryRaw`
        SELECT 
          id, 
          name, 
          description, 
          category, 
          country, 
          city, 
          rating::float as rating, 
          image_url as "imageUrl",
          ST_X(location::geometry) as longitude, 
          ST_Y(location::geometry) as latitude,
          ST_Distance(location, ST_SetSRID(ST_Point(${longitude}, ${latitude}), 4326)::geography) as distance
        FROM public.places
        WHERE 
          ST_DWithin(location, ST_SetSRID(ST_Point(${longitude}, ${latitude}), 4326)::geography, ${radiusInMeters})
        ORDER BY distance ASC;
      `;
    }

    return queryResult.map(r => ({
      id: r.id,
      name: r.name,
      description: r.description,
      category: r.category,
      country: r.country,
      city: r.city,
      rating: r.rating || 5.0,
      imageUrl: r.imageUrl,
      longitude: parseFloat(r.longitude),
      latitude: parseFloat(r.latitude),
      distance: Math.round(parseFloat(r.distance)),
    }));
  }

  /**
   * Find places within a geographical bounding box (useful for map viewports)
   */
  async findInBoundingBox(
    minLng: number,
    minLat: number,
    maxLng: number,
    maxLat: number,
  ): Promise<SpatialPlace[]> {
    if (this.prisma.isMockMode) {
      const filtered = mockPlaces.filter(p => {
        return p.longitude >= minLng && p.longitude <= maxLng && p.latitude >= minLat && p.latitude <= maxLat;
      });

      return filtered.map(p => ({
        id: p.id,
        name: p.name,
        description: p.description,
        category: p.category,
        country: p.country,
        city: p.city,
        rating: p.rating,
        imageUrl: p.imageUrl,
        longitude: p.longitude,
        latitude: p.latitude,
      }));
    }

    const queryResult: any[] = await this.prisma.$queryRaw`
      SELECT 
        id, 
        name, 
        description, 
        category, 
        country, 
        city, 
        rating::float as rating, 
        image_url as "imageUrl",
        ST_X(location::geometry) as longitude, 
        ST_Y(location::geometry) as latitude
      FROM public.places
      WHERE 
        location::geometry && ST_MakeEnvelope(${minLng}, ${minLat}, ${maxLng}, ${maxLat}, 4326);
    `;

    return queryResult.map(r => ({
      id: r.id,
      name: r.name,
      description: r.description,
      category: r.category,
      country: r.country,
      city: r.city,
      rating: r.rating || 5.0,
      imageUrl: r.imageUrl,
      longitude: parseFloat(r.longitude),
      latitude: parseFloat(r.latitude),
    }));
  }
}
