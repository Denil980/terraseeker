import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CacheService } from '../cache/cache.service';
import { MockDb } from '../prisma/mock-db';

@Injectable()
export class ItineraryService {
  constructor(
    private prisma: PrismaService,
    private cache: CacheService,
  ) {}

  /**
   * Retrieves an itinerary by ID (caching check for public ones)
   */
  async getById(id: string): Promise<any> {
    if (this.prisma.isMockMode) {
      const itinerary = MockDb.findItineraryUnique(id);
      if (!itinerary) {
        throw new NotFoundException(`Itinerary with ID "${id}" not found`);
      }
      return itinerary;
    }

    const cacheKey = `itinerary:${id}`;
    const cached = await this.cache.get(cacheKey);
    if (cached) return cached;

    const itinerary = await this.prisma.itinerary.findUnique({
      where: { id },
      include: {
        days: {
          include: {
            items: {
              include: {
                place: true,
              },
            },
          },
        },
      },
    });

    if (!itinerary) {
      throw new NotFoundException(`Itinerary with ID "${id}" not found`);
    }

    const parsed = this.parseSerializedItinerary(itinerary);

    // Cache public itineraries for 1 hour
    if (parsed.isPublic) {
      await this.cache.set(cacheKey, parsed, 3600);
    }

    return parsed;
  }

  /**
   * Get public itineraries
   */
  async getPublicItineraries(): Promise<any[]> {
    if (this.prisma.isMockMode) {
      return MockDb.findItinerariesPublic();
    }

    const cacheKey = 'itineraries:public';
    const cached = await this.cache.get<any[]>(cacheKey);
    if (cached) return cached;

    const itineraries = await this.prisma.itinerary.findMany({
      where: { isPublic: true },
      orderBy: { createdAt: 'desc' },
      include: {
        profile: {
          select: {
            username: true,
            avatarUrl: true,
          },
        },
      },
    });

    const parsed = this.parseSerializedItineraries(itineraries);
    await this.cache.set(cacheKey, parsed, 300); // cache public feed for 5 minutes
    return parsed;
  }

  /**
   * Get itineraries owned by a specific user
   */
  async getByUserId(userId: string): Promise<any[]> {
    if (this.prisma.isMockMode) {
      return MockDb.findItinerariesByUserId(userId);
    }

    const itineraries = await this.prisma.itinerary.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        days: {
          include: {
            items: {
              include: {
                place: true,
              },
            },
          },
        },
      },
    });

    return this.parseSerializedItineraries(itineraries);
  }

  /**
   * Deletes an itinerary (invalidates cache)
   */
  async delete(id: string, userId: string): Promise<boolean> {
    if (this.prisma.isMockMode) {
      const success = MockDb.deleteItinerary(id, userId);
      if (!success) throw new NotFoundException(`Itinerary "${id}" not found`);
      return true;
    }

    const itinerary = await this.prisma.itinerary.findUnique({ where: { id } });
    if (!itinerary) throw new NotFoundException(`Itinerary "${id}" not found`);
    if (itinerary.userId !== userId) throw new Error('Unauthorized deletion request');

    await this.prisma.itinerary.delete({ where: { id } });
    await this.cache.del(`itinerary:${id}`);
    await this.cache.del('itineraries:public');
    return true;
  }

  /**
   * Toggles the visibility of an itinerary (invalidates cache)
   */
  async togglePublic(id: string, userId: string, isPublic: boolean): Promise<any> {
    if (this.prisma.isMockMode) {
      const updated = MockDb.updateItineraryPublic(id, userId, isPublic);
      if (!updated) throw new NotFoundException(`Itinerary "${id}" not found`);
      return updated;
    }

    const itinerary = await this.prisma.itinerary.findUnique({ where: { id } });
    if (!itinerary) throw new NotFoundException(`Itinerary "${id}" not found`);
    if (itinerary.userId !== userId) throw new Error('Unauthorized share request');

    const updated = await this.prisma.itinerary.update({
      where: { id },
      data: { isPublic },
    });

    await this.cache.del(`itinerary:${id}`);
    await this.cache.del('itineraries:public');

    return this.parseSerializedItinerary(updated);
  }

  /**
   * Fetch community posts (Redis cached for fast reading)
   */
  async getCommunityFeed(): Promise<any[]> {
    if (this.prisma.isMockMode) {
      return MockDb.findCommunityPosts();
    }

    const cacheKey = 'community:feed';
    const cached = await this.cache.get<any[]>(cacheKey);
    if (cached) return cached;

    const posts = await this.prisma.communityPost.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        profile: {
          select: {
            username: true,
            avatarUrl: true,
          },
        },
      },
    });

    const parsedPosts = await Promise.all(
      posts.map(async (p) => {
        const postCopy = { ...p, placeId: null as string | null, place: null as any };
        if (p.content && p.content.includes('|||')) {
          const parts = p.content.split('|||');
          postCopy.content = parts[0];
          const rawPlaceId = parts[1];
          postCopy.placeId = rawPlaceId;

          const resolvedId = this.resolvePlaceId(rawPlaceId);
          if (this.isValidUuid(resolvedId)) {
            try {
              const place = await this.prisma.place.findUnique({
                where: { id: resolvedId },
              });
              if (place) {
                postCopy.place = {
                  name: place.name,
                  city: place.city || '',
                  country: place.country,
                };
              }
            } catch (e) {
              console.error('Failed to resolve tagged place:', e);
            }
          }
        }
        return postCopy;
      })
    );

    await this.cache.set(cacheKey, parsedPosts, 120); // Cache feed for 2 minutes
    return parsedPosts;
  }

  /**
   * Create a community feed post (invalidates cache)
   */
  async createCommunityPost(userId: string, content: string, imageUrl?: string, placeId?: string): Promise<any> {
    if (this.prisma.isMockMode) {
      return MockDb.createCommunityPost(userId, content, imageUrl, placeId);
    }

    const contentWithTag = placeId ? `${content}|||${placeId}` : content;

    const post = await this.prisma.communityPost.create({
      data: {
        userId,
        content: contentWithTag,
        imageUrl,
      },
      include: {
        profile: {
          select: {
            username: true,
            avatarUrl: true,
          },
        },
      },
    });

    await this.cache.del('community:feed');

    const postCopy = { ...post, content, placeId: placeId || null, place: null as any };
    if (placeId) {
      const resolvedId = this.resolvePlaceId(placeId);
      if (this.isValidUuid(resolvedId)) {
        try {
          const place = await this.prisma.place.findUnique({
            where: { id: resolvedId },
          });
          if (place) {
            postCopy.place = {
              name: place.name,
              city: place.city || '',
              country: place.country,
            };
          }
        } catch (e) {
          console.error('Failed to resolve tagged place:', e);
        }
      }
    }
    return postCopy;
  }

  private resolvePlaceId(placeId: string): string {
    const mapping: Record<string, string> = {
      'kyoto': 'e1d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',    // Golden Pavilion
      'patagonia': 'e6d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',  // Base Las Torres
      'matterhorn': 'e7d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f', // Matterhorn Peak
      'serengeti': 'e8d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',  // Serengeti Savanna
    };
    return mapping[placeId] || placeId;
  }

  private isValidUuid(id: string): boolean {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    return uuidRegex.test(id);
  }

  private parseSerializedItinerary(itinerary: any): any {
    if (!itinerary) return itinerary;
    if (itinerary.description && itinerary.description.includes('|||')) {
      const parts = itinerary.description.split('|||');
      const descriptionText = parts[0];
      try {
        const meta = JSON.parse(parts[1]);
        return {
          ...itinerary,
          description: descriptionText,
          hotels: meta.hotels || [],
          foodRecommendations: meta.foodRecommendations || [],
          events: meta.events || [],
          budgetBreakdown: meta.budgetBreakdown || null,
        };
      } catch (e) {
        console.warn('Failed to parse serialized itinerary metadata:', e);
      }
    }
    return {
      ...itinerary,
      hotels: itinerary.hotels || [],
      foodRecommendations: itinerary.foodRecommendations || [],
      events: itinerary.events || [],
      budgetBreakdown: itinerary.budgetBreakdown || null,
    };
  }

  private parseSerializedItineraries(itineraries: any[]): any[] {
    if (!itineraries) return [];
    return itineraries.map(it => this.parseSerializedItinerary(it));
  }
}
