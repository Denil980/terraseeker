import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { createClient, RedisClientType } from 'redis';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class CacheService implements OnModuleInit, OnModuleDestroy {
  private client: RedisClientType;
  private isConnected = false;

  constructor(private configService: ConfigService) {
    const url = this.configService.get<string>('REDIS_URL') || 'redis://localhost:6379';
    this.client = createClient({
      url,
      socket: {
        reconnectStrategy: (retries) => {
          // Only attempt reconnection every 30 seconds to prevent console spam
          return 30000;
        },
      },
    });
    
    this.client.on('error', (err) => {
      console.warn('Redis client error. Caching will fall back to cache-miss:', err.message);
      this.isConnected = false;
    });

    this.client.on('connect', () => {
      console.log('Redis connected successfully.');
      this.isConnected = true;
    });
  }

  async onModuleInit() {
    // Connect in the background without awaiting to prevent blocking NestJS startup when Redis is offline
    this.client.connect().catch(() => {
      // Error is already handled by the client.on('error') listener
    });
  }

  async onModuleDestroy() {
    if (this.client.isOpen) {
      await this.client.quit();
    }
  }

  async get<T>(key: string): Promise<T | null> {
    if (!this.isConnected) return null;
    try {
      const data = await this.client.get(key);
      return data ? JSON.parse(data) : null;
    } catch (err) {
      console.warn(`Redis get failed for key "${key}":`, err.message);
      return null;
    }
  }

  async set(key: string, value: any, ttlSeconds = 3600): Promise<void> {
    if (!this.isConnected) return;
    try {
      const serialized = JSON.stringify(value);
      await this.client.setEx(key, ttlSeconds, serialized);
    } catch (err) {
      console.warn(`Redis set failed for key "${key}":`, err.message);
    }
  }

  async del(key: string): Promise<void> {
    if (!this.isConnected) return;
    try {
      await this.client.del(key);
    } catch (err) {
      console.warn(`Redis del failed for key "${key}":`, err.message);
    }
  }
}
