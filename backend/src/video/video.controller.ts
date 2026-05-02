import { Controller, Post, Body, Get, Param, UseGuards, Req } from '@nestjs/common';
import { VideoService } from './video.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('api/video')
export class VideoController {
  constructor(private readonly videoService: VideoService) {}

  @UseGuards(JwtAuthGuard)
  @Post('generate')
  async generate(@Body() body: { prompt: string }, @Req() req: any) {
    return this.videoService.create(body.prompt, req.user.userId);
  }

  @Get('history/:userId')
  async getHistory(@Param('userId') userId: string) {
    return this.videoService.findByUser(userId);
  }

  @Get(':id')
  async getVideo(@Param('id') id: string) {
    return this.videoService.findOne(id);
  }
}
