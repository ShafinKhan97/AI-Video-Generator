import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type VideoDocument = Video & Document;

@Schema({ timestamps: true })
export class Video {
  @Prop({ required: true })
  prompt: string;

  @Prop()
  videoUrl: string;

  @Prop({ default: 'pending', enum: ['pending', 'generating', 'completed', 'failed'] })
  status: string;

  @Prop({ required: true })
  userId: string;

  @Prop()
  replicateId: string;

  @Prop()
  error: string;
}

export const VideoSchema = SchemaFactory.createForClass(Video);
