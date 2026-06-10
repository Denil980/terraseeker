import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private pool: Pool;

  public isMockMode = false;

  constructor(configService: ConfigService) {
    let connectionString = configService.get<string>('DATABASE_URL');
    if (!connectionString) {
      connectionString = 'postgresql://postgres:postgres@localhost:5432/terraseeker?schema=public';
    }
    const pool = new Pool({ connectionString });
    const adapter = new PrismaPg(pool);
    super({ adapter });
    this.pool = pool;
  }

  async onModuleInit() {
    try {
      // Run a simple query to eagerly verify if PostgreSQL is actually online
      await this.$queryRaw`SELECT 1`;
      console.log('Successfully connected to PostgreSQL database.');
    } catch (err) {
      console.warn('----------------------------------------------------');
      console.warn('WARNING: Failed to connect to PostgreSQL database.');
      console.warn('TerraSeeker will run in IN-MEMORY MOCK DATABASE MODE.');
      console.warn('No local PostgreSQL database required.');
      console.warn('----------------------------------------------------');
      this.isMockMode = true;
    }
  }

  async onModuleDestroy() {
    if (!this.isMockMode) {
      try {
        await this.$disconnect();
        await this.pool.end();
      } catch (err) {
        // Ignore disconnection errors during shutdown
      }
    }
  }
}
