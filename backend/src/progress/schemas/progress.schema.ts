import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ProgressDocument = Progress & Document;

@Schema({ timestamps: true })
export class Progress {
    @Prop({ type: Types.ObjectId, ref: 'User', required: true })
    userId: Types.ObjectId;

    @Prop({ type: Types.ObjectId, ref: 'Concept', required: true })
    conceptId: Types.ObjectId;

    @Prop({ default: false })
    completed: boolean;

    @Prop({ type: [{ type: Types.ObjectId, ref: 'Practice' }], default: [] })
    practicesCompleted: Types.ObjectId[];

    @Prop({ type: Date })
    lastAttemptDate: Date;

    @Prop({ min: 0, max: 100 })
    score?: number;
}

export const ProgressSchema = SchemaFactory.createForClass(Progress);

// Create compound index for efficient queries
ProgressSchema.index({ userId: 1, conceptId: 1 }, { unique: true });
