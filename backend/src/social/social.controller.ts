import { Controller, Get, Post, Delete, Body, Param, Headers, UnauthorizedException } from '@nestjs/common';
import { SocialService } from './social.service';

@Controller('social')
export class SocialController {
  constructor(private readonly socialService: SocialService) {}

  @Post('follow/:id')
  async follow(
    @Param('id') followingId: string,
    @Headers('x-user-id') userIdHeader?: string,
  ) {
    const followerId = userIdHeader || 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f';
    const success = await this.socialService.follow(followerId, followingId);
    return { success };
  }

  @Post('unfollow/:id')
  async unfollow(
    @Param('id') followingId: string,
    @Headers('x-user-id') userIdHeader?: string,
  ) {
    const followerId = userIdHeader || 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f';
    const success = await this.socialService.unfollow(followerId, followingId);
    return { success };
  }

  @Get('stats/:id')
  async getFollowStats(@Param('id') userId: string) {
    const stats = await this.socialService.getFollowStats(userId);
    const activeUserId = 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f'; // default main explorer
    const isFollowing = await this.socialService.isFollowing(activeUserId, userId);
    return {
      ...stats,
      isFollowing,
    };
  }

  @Get('comments/:postId')
  async getComments(@Param('postId') postId: string) {
    return this.socialService.getComments(postId);
  }

  @Post('comments')
  async addComment(
    @Body() body: { postId: string; content: string; parentId?: string | null },
    @Headers('x-user-id') userIdHeader?: string,
  ) {
    const userId = userIdHeader || 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f';
    if (!body.content || !body.content.trim()) {
      throw new Error('Comment content cannot be empty');
    }
    return this.socialService.addComment(body.postId, userId, body.content, body.parentId);
  }

  @Delete('comments/:id')
  async removeComment(
    @Param('id') commentId: string,
    @Headers('x-user-id') userIdHeader?: string,
  ) {
    const userId = userIdHeader || 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f';
    const success = await this.socialService.removeComment(commentId, userId);
    if (!success) {
      throw new UnauthorizedException('Unable to delete comment: not authorized or not found');
    }
    return { success };
  }

  @Post('like/:postId')
  async toggleLike(
    @Param('postId') postId: string,
    @Headers('x-user-id') userIdHeader?: string,
  ) {
    const userId = userIdHeader || 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f';
    const likesCount = await this.socialService.toggleLike(postId, userId);
    return { likesCount };
  }
}
