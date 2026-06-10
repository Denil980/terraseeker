import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MockDb } from '../prisma/mock-db';
import { randomUUID } from 'crypto';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService) {}

  async login(username: string) {
    if (this.prisma.isMockMode) {
      const profile = MockDb.findProfileByUsername(username);
      if (!profile) {
        throw new NotFoundException(`Profile with username @${username} not found`);
      }
      return profile;
    }

    const profile = await this.prisma.profile.findUnique({
      where: { username },
    });

    if (!profile) {
      throw new NotFoundException(`Profile with username @${username} not found`);
    }
    return profile;
  }

  async signup(data: {
    username: string;
    fullName?: string;
    avatarUrl?: string;
    countriesVisited?: string[];
  }) {
    if (this.prisma.isMockMode) {
      const existing = MockDb.findProfileByUsername(data.username);
      if (existing) {
        throw new ConflictException(`Username @${data.username} is already taken`);
      }
      return MockDb.createProfile(data);
    }

    const existing = await this.prisma.profile.findUnique({
      where: { username: data.username },
    });
    if (existing) {
      throw new ConflictException(`Username @${data.username} is already taken`);
    }

    const id = randomUUID();

    return this.prisma.profile.create({
      data: {
        id,
        username: data.username,
        fullName: data.fullName || null,
        avatarUrl: data.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
        exploredScore: 0,
        countriesVisited: data.countriesVisited || [],
      },
    });
  }

  async getProfile(id: string) {
    if (this.prisma.isMockMode) {
      const profile = MockDb.findProfileById(id);
      if (!profile) {
        throw new NotFoundException(`Profile with ID ${id} not found`);
      }
      return profile;
    }

    const profile = await this.prisma.profile.findUnique({
      where: { id },
    });

    if (!profile) {
      throw new NotFoundException(`Profile with ID ${id} not found`);
    }
    return profile;
  }
}
