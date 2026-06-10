import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ChatOpenAI, OpenAIEmbeddings } from '@langchain/openai';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { ConfigService } from '@nestjs/config';
import { z } from 'zod';
import { mockPlaces, MockDb } from '../prisma/mock-db';

// Zod Schema to Enforce Structured Output Matching Database Schema
const ItineraryItemSchema = z.object({
  startTime: z.string().describe('Start time of stop in HH:mm format'),
  endTime: z.string().optional().describe('End time of stop in HH:mm format'),
  customTitle: z.string().describe('Name of the place or activity'),
  customNotes: z.string().describe('Tips, descriptions, or photogenic spots to look for'),
  transitMode: z.enum(['walk', 'train', 'drive', 'cycle']).nullable().describe('Transit mode from the previous stop'),
  transitDuration: z.number().nullable().describe('Transit time in minutes'),
  placeName: z.string().optional().describe('Name of the matching point of interest'),
});

const ItineraryDaySchema = z.object({
  dayNumber: z.number().describe('Day index (starting from 1)'),
  theme: z.string().describe('Core theme of this day (e.g., Kyoto Historic Walking Tour)'),
  items: z.array(ItineraryItemSchema),
});

const HotelSchema = z.object({
  name: z.string().describe('Name of recommended hotel'),
  starRating: z.number().describe('Star rating out of 5'),
  pricePerNight: z.number().describe('Estimated cost per night in USD'),
  description: z.string().describe('Quick summary of why this hotel fits the traveller style')
});

const FoodSchema = z.object({
  placeName: z.string().describe('Name of restaurant, cafe, or food stall'),
  type: z.string().describe('Type of cuisine or food (e.g. Ramen, Sushi, Local Street Food)'),
  description: z.string().describe('Description of must-try dishes'),
  costRange: z.string().describe('Estimated price tier (e.g. $, $$, $$$)')
});

const EventSchema = z.object({
  name: z.string().describe('Name of local event or festival during the trip'),
  description: z.string().describe('Description of the event'),
  ticketPrice: z.number().describe('Estimated ticket cost in USD (0 if free)')
});

const BudgetBreakdownSchema = z.object({
  accommodation: z.number().describe('Estimated total cost for stays in USD'),
  food: z.number().describe('Estimated total cost for food in USD'),
  attractions: z.number().describe('Estimated total cost for attractions in USD'),
  transportation: z.number().describe('Estimated total cost for transportation in USD'),
  total: z.number().describe('Grand total estimated cost in USD')
});

const ItineraryResponseSchema = z.object({
  title: z.string().describe('Catchy, adventurous title for the expedition'),
  description: z.string().describe('A high-fidelity descriptive summary of the trip'),
  budget: z.enum(['budget', 'moderate', 'luxury']),
  difficulty: z.enum(['easy', 'moderate', 'challenging']),
  duration: z.number().describe('Total duration in days'),
  days: z.array(ItineraryDaySchema),
  hotels: z.array(HotelSchema).describe('List of 2-3 recommended hotels matching style and budget'),
  foodRecommendations: z.array(FoodSchema).describe('List of must-try restaurants or local street food spots'),
  events: z.array(EventSchema).describe('Recommended local cultural events or seasonal festivals'),
  budgetBreakdown: BudgetBreakdownSchema.describe('Calculated total breakdown of all expected costs')
});

export type GeneratedItinerary = z.infer<typeof ItineraryResponseSchema>;

@Injectable()
export class AiPlannerService {
  private embeddings: OpenAIEmbeddings;
  private model: ChatOpenAI;

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY') || 'mock-api-key';
    this.embeddings = new OpenAIEmbeddings({ openAIApiKey: apiKey });
    this.model = new ChatOpenAI({
      openAIApiKey: apiKey,
      modelName: 'gpt-4o-mini',
      temperature: 0.2,
    });
  }

  /**
   * Run semantic vector search on pgvector places table
   */
  async searchVectorPlaces(queryText: string, limit = 5): Promise<any[]> {
    if (this.prisma.isMockMode) {
      const text = (queryText || '').toLowerCase();
      const matched = mockPlaces.filter(
        (p) =>
          p.name.toLowerCase().includes(text) ||
          (p.description || '').toLowerCase().includes(text) ||
          p.category.toLowerCase().includes(text) ||
          p.country.toLowerCase().includes(text),
      );
      return matched.slice(0, limit);
    }

    try {
      const apiKey = this.configService.get<string>('OPENAI_API_KEY');
      if (!apiKey || apiKey === 'mock-api-key') {
        console.warn('OPENAI_API_KEY is not defined. Falling back to simple keyword match.');
        return this.prisma.$queryRaw`
          SELECT id, name, description, category, country, city, rating::float as rating, image_url as "imageUrl"
          FROM public.places
          WHERE name ILIKE ${'%' + queryText + '%'} OR description ILIKE ${'%' + queryText + '%'}
          LIMIT ${limit};
        `;
      }

      const queryVector = await this.embeddings.embedQuery(queryText);
      const vectorStr = `[${queryVector.join(',')}]`;

      // Call pgvector cosine distance operator <=>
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
        ORDER BY embedding <=> ${vectorStr}::vector
        LIMIT ${limit};
      `;

      return queryResult.map(r => ({
        id: r.id,
        name: r.name,
        description: r.description,
        category: r.category,
        country: r.country,
        city: r.city,
        rating: r.rating,
        imageUrl: r.imageUrl,
        longitude: parseFloat(r.longitude),
        latitude: parseFloat(r.latitude),
      }));
    } catch (err) {
      console.error('Vector search failed. Returning empty list:', err.message);
      return [];
    }
  }

  async generateItinerary(
    prompt: string,
    userId: string,
    selectedBudget?: string,
    selectedDuration?: number,
    selectedStyle?: string,
    notesText?: string,
  ): Promise<any> {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    const isOfflineMode = this.prisma.isMockMode || !apiKey || apiKey === 'mock-api-key' || apiKey.trim() === '';

    // Load user profile history and past itineraries for memory constraints
    let countriesVisited: string[] = [];
    let previousItineraries: string[] = [];
    try {
      if (this.prisma.isMockMode) {
        const profile = MockDb.findProfileById(userId);
        if (profile) countriesVisited = profile.countriesVisited;
        previousItineraries = MockDb.findItinerariesByUserId(userId).map(i => i.title);
      } else {
        const profile = await this.prisma.profile.findUnique({ where: { id: userId } });
        if (profile) countriesVisited = profile.countriesVisited;
        const itineraries = await this.prisma.itinerary.findMany({ where: { userId } });
        previousItineraries = itineraries.map(i => i.title);
      }
    } catch (e) {
      console.warn('Could not read user profile history for AI constraints:', e);
    }

    if (isOfflineMode) {
      console.log(`[AI Planner] Running in offline generator mode for prompt: "${prompt}". User has visited: ${countriesVisited.join(', ') || 'none'}`);
      
      const budget = selectedBudget || 'moderate';
      const duration = selectedDuration || 3;
      const style = selectedStyle || 'adventure';

      let title = `${prompt.split(' ').slice(0, 3).join(' ')} Expedition`;
      let description = `A custom-tailored ${style} journey generated offline for: "${prompt}".`;
      let difficulty = 'moderate';
      let days = [];

      // Generate days based on duration
      for (let d = 1; d <= duration; d++) {
        days.push({
          dayNumber: d,
          theme: d === 1 ? 'Arrival & Orientation' : d === duration ? 'Final Sightseeing & Departure' : `Exploring Scenic Spots (Day ${d})`,
          items: [
            {
              startTime: '09:00',
              endTime: '12:00',
              customTitle: d === 1 ? 'Arrival & Hotel Check-in' : 'Scenic Viewpoint Trek',
              customNotes: d === 1 ? 'Arrive at destination, settle into your accommodation, and review the local maps.' : 'Enjoy a morning walk up the scenic overlook to take photographs and explore.',
              transitMode: 'walk',
              transitDuration: 15,
              placeId: null
            },
            {
              startTime: '14:00',
              endTime: '17:00',
              customTitle: 'Cultural Landmark & Local Market Tour',
              customNotes: 'Visit historical monuments, interact with local guides, and sample regional street food.',
              transitMode: 'drive',
              transitDuration: 25,
              placeId: null
            }
          ]
        });
      }

      // Generate mock hotels, food, events, and budget breakdown matching inputs
      const multiplier = duration;
      const stayRate = budget === 'luxury' ? 350 : budget === 'budget' ? 60 : 150;
      const foodRate = budget === 'luxury' ? 100 : budget === 'budget' ? 20 : 45;
      
      const hotels = [
        {
          name: budget === 'luxury' ? 'Grand Vista Palace & Spa' : budget === 'budget' ? 'Explorer Backpackers Hostel' : 'Midtown Comfort Suites',
          starRating: budget === 'luxury' ? 5 : budget === 'budget' ? 2 : 4,
          pricePerNight: stayRate,
          description: `Highly-rated stay fitting a ${budget} traveler style with easy access to transit.`
        }
      ];

      const foodRecommendations = [
        {
          placeName: 'The Local Bistro & Cafe',
          type: 'Local Cuisine',
          description: 'Try the signature traditional dishes and freshly brewed regional coffee.',
          costRange: budget === 'luxury' ? '$$$' : budget === 'budget' ? '$' : '$$'
        }
      ];

      const events = [
        {
          name: 'Seasonal Cultural Festival',
          description: 'A weekly celebration featuring live performances, local crafts, and street vendors.',
          ticketPrice: budget === 'luxury' ? 25 : 0
        }
      ];

      const budgetBreakdown = {
        accommodation: stayRate * multiplier,
        food: foodRate * multiplier,
        attractions: 30 * multiplier,
        transportation: 25 * multiplier,
        total: (stayRate + foodRate + 30 + 25) * multiplier
      };

      // Save to in-memory store
      return MockDb.createItinerary({
        userId,
        title,
        description,
        budget,
        difficulty,
        duration,
        hotels,
        foodRecommendations,
        events,
        budgetBreakdown,
        days
      });
    }

    // 1. Search vector DB for matching destinations
    const matchedPlaces = await this.searchVectorPlaces(prompt, 6);
    const placesContext = matchedPlaces
      .map(p => `- Name: ${p.name}, Category: ${p.category}, Location: ${p.city}, ${p.country}, Description: ${p.description}`)
      .join('\n');

    // 2. Setup system memory prompt
    const memoryContext = `User Travel History:
    - Countries Visited: ${countriesVisited.join(', ') || 'None'}
    - Previous Itineraries planned: ${previousItineraries.join(', ') || 'None'}
    
    CRITICAL PLANNING RULES:
    1. Avoid recommending previously visited places or repeating previous itinerary structures unless the user prompt explicitly requests it.
    2. Duration MUST be strictly ${selectedDuration || 3} days.
    3. Budget tier MUST be strictly ${selectedBudget || 'moderate'}.
    4. Incorporate this style preference: ${selectedStyle || 'any'}.
    ${notesText ? `5. Integrate this custom uploaded trip notes context:\n${notesText}` : ''}`;

    // 3. Setup prompt template
    const promptTemplate = ChatPromptTemplate.fromMessages([
      [
        'system',
        `You are Terra AI, a master concierge for global exploration. Your goal is to engineer high-precision travel plans.
        Here are relevant points of interest from our vector database that you can integrate:
        {places_context}

        {memory_context}

        Format the output as a structured JSON object matching the requested schema. Ensure the durations, budget, and locations conform to the user's intent.`,
      ],
      ['user', 'Generate an itinerary for: {user_prompt}'],
    ]);

    // 4. Chain with structured output format
    const structuredModel = this.model.withStructuredOutput(ItineraryResponseSchema);
    const chain = promptTemplate.pipe(structuredModel);

    // 5. Invoke LLM
    const response = (await chain.invoke({
      places_context: placesContext || 'No specific database items matched.',
      memory_context: memoryContext,
      user_prompt: prompt,
    })) as GeneratedItinerary;

    // Serialize extra fields (hotels, food, events, budgetBreakdown) into description string to avoid DB migrations
    const serializedDescription = `${response.description}|||${JSON.stringify({
      hotels: response.hotels || [],
      foodRecommendations: response.foodRecommendations || [],
      events: response.events || [],
      budgetBreakdown: response.budgetBreakdown || null
    })}`;

    // 6. Save generated itinerary to PostgreSQL
    const savedItinerary = await this.prisma.itinerary.create({
      data: {
        userId,
        title: response.title,
        description: serializedDescription,
        budget: response.budget,
        difficulty: response.difficulty,
        duration: response.duration,
        days: {
          create: response.days.map((day) => {
            return {
              dayNumber: day.dayNumber,
              theme: day.theme,
              items: {
                create: day.items.map((item, idx) => {
                  const matched = matchedPlaces.find(
                    (p) => p.name.toLowerCase() === (item.placeName || '').toLowerCase(),
                  );
                  return {
                    startTime: item.startTime,
                    endTime: item.endTime || null,
                    customTitle: item.customTitle,
                    customNotes: item.customNotes,
                    transitMode: item.transitMode,
                    transitDuration: item.transitDuration,
                    sequenceNumber: idx,
                    placeId: matched ? matched.id : null,
                  };
                }),
              },
            };
          }),
        },
      },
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

    // Return the combined parsed object
    return {
      ...savedItinerary,
      description: response.description,
      hotels: response.hotels || [],
      foodRecommendations: response.foodRecommendations || [],
      events: response.events || [],
      budgetBreakdown: response.budgetBreakdown || null
    };
  }
}
