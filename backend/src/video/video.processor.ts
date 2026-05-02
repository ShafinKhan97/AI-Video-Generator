import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { VideoService } from './video.service';
import { ConfigService } from '@nestjs/config';
import Replicate from 'replicate';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import axios from 'axios';

@Processor('video-generation')
export class VideoProcessor extends WorkerHost {
  private replicate: Replicate;
  private s3Client: S3Client;

  constructor(
    private readonly videoService: VideoService,
    private readonly configService: ConfigService,
  ) {
    super();
    this.replicate = new Replicate({
      auth: this.configService.get<string>('REPLICATE_API_TOKEN'),
    });

    this.s3Client = new S3Client({
      region: this.configService.get<string>('AWS_REGION')!,
      credentials: {
        accessKeyId: this.configService.get<string>('AWS_ACCESS_KEY_ID')!,
        secretAccessKey: this.configService.get<string>('AWS_SECRET_ACCESS_KEY')!,
      },
    });

  }

  async process(job: Job<any, any, string>): Promise<any> {
    const { videoId, prompt } = job.data;

    try {
      await this.videoService.updateStatus(videoId, { status: 'generating' });

      // Call Replicate
      // Using minimax/video-01 as it is one of the best current models
      const output = await this.replicate.run(
        "minimax/video-01",
        {
          input: {
            prompt: prompt
          }
        }
      );

      const videoUrl = Array.isArray(output) ? output[0] : output;

      if (!videoUrl) {
        throw new Error('No video URL returned from Replicate');
      }

      // Upload to S3 for permanent storage
      const s3Url = await this.uploadToS3(videoUrl, videoId);

      await this.videoService.updateStatus(videoId, {
        status: 'completed',
        videoUrl: s3Url,
      });

      return { videoId, s3Url };
    } catch (error) {
      console.error('Video processing failed:', error);
      await this.videoService.updateStatus(videoId, {
        status: 'failed',
        error: error.message,
      });
      throw error;
    }
  }

  private async uploadToS3(url: string, videoId: string): Promise<string> {
    const response = await axios.get(url, { responseType: 'arraybuffer' });
    const buffer = Buffer.from(response.data, 'binary');

    const bucketName = this.configService.get<string>('AWS_S3_BUCKET');
    const key = `videos/${videoId}.mp4`;

    await this.s3Client.send(
      new PutObjectCommand({
        Bucket: bucketName,
        Key: key,
        Body: buffer,
        ContentType: 'video/mp4',
      }),
    );

    return `https://${bucketName}.s3.${this.configService.get<string>('AWS_REGION')}.amazonaws.com/${key}`;
  }
}
