import { Injectable } from '@nestjs/common';
import { MockDb } from '../prisma/mock-db';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SocialService {
  constructor(private prisma: PrismaService) {}

  async follow(followerId: string, followingId: string): Promise<boolean> {
    return MockDb.followUser(followerId, followingId);
  }

  async unfollow(followerId: string, followingId: string): Promise<boolean> {
    return MockDb.unfollowUser(followerId, followingId);
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    return MockDb.isFollowing(followerId, followingId);
  }

  async getFollowStats(userId: string) {
    return MockDb.getFollowStats(userId);
  }

  async getComments(postId: string) {
    return MockDb.findCommentsByPostId(postId);
  }

  async addComment(postId: string, userId: string, content: string, parentId?: string | null) {
    return MockDb.createComment(postId, userId, content, parentId || null);
  }

  async removeComment(commentId: string, userId: string): Promise<boolean> {
    return MockDb.deleteComment(commentId, userId);
  }

  async toggleLike(postId: string, userId: string): Promise<number> {
    if (this.prisma.isMockMode) {
      return MockDb.toggleLikePost(postId, userId);
    }

    try {
      // Check if user already liked this post
      const existingLike = await this.prisma.postLike.findUnique({
        where: {
          postId_userId: {
            postId,
            userId,
          },
        },
      });

      if (existingLike) {
        // Unlike post
        await this.prisma.postLike.delete({
          where: {
            id: existingLike.id,
          },
        });

        const updatedPost = await this.prisma.communityPost.update({
          where: { id: postId },
          data: {
            likesCount: {
              decrement: 1,
            },
          },
        });

        return updatedPost.likesCount;
      } else {
        // Like post
        await this.prisma.postLike.create({
          data: {
            postId,
            userId,
          },
        });

        const updatedPost = await this.prisma.communityPost.update({
          where: { id: postId },
          data: {
            likesCount: {
              increment: 1,
            },
          },
        });

        return updatedPost.likesCount;
      }
    } catch (e) {
      console.error('Failed to toggle post like:', e);
      // Fallback to in-memory if DB throws errors
      return MockDb.toggleLikePost(postId, userId);
    }
  }
}
