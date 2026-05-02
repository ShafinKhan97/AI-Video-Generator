import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Video, VideoDocument } from './video.schema';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class VideoService {
  constructor(
    @InjectModel(Video.name) private videoModel: Model<VideoDocument>,
    @InjectQueue('video-generation') private videoQueue: Queue,
  ) {}

  async create(prompt: string, userId: string) {
    const video = new this.videoModel({
      prompt,
      userId,
      status: 'pending',
    });
    await video.save();

    // Add to queue
    await this.videoQueue.add('generate', {
      videoId: video._id,
      prompt,
    });

    return video;
  }

  async findOne(id: string) {
    return this.videoModel.findById(id).exec();
  }

  async findByUser(userId: string) {
    return this.videoModel.find({ userId }).sort({ createdAt: -1 }).exec();
  }

  async updateStatus(id: string, update: Partial<Video>) {
    return this.videoModel.findByIdAndUpdate(id, update, { returnDocument: 'after' }).exec();

  }
}
