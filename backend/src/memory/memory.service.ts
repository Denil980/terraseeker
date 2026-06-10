import { Injectable } from '@nestjs/common';
import { MockDb } from '../prisma/mock-db';

@Injectable()
export class MemoryService {
  async getMemory(userId: string, placeId: string) {
    return MockDb.findMemory(userId, placeId);
  }

  async getUserMemories(userId: string) {
    return MockDb.findMemoriesByUserId(userId);
  }

  async upsertMemory(userId: string, placeId: string, data: any) {
    return MockDb.upsertMemory(userId, placeId, data);
  }
}
