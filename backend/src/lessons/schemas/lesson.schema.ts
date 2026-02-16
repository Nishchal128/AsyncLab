import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type LessonDocument = Lesson & Document;

export enum LessonCategory {
    CORE_JS = 'core-js',
    ASYNC_JS = 'async-js',
    NODEJS = 'nodejs',
}

@Schema({ timestamps: true })
export class Lesson {
    @Prop({ required: true })
    title: string;

    @Prop({ required: true })
    description: string;

    @Prop({ required: true })
    order: number;

    @Prop({ required: true, enum: LessonCategory })
    category: LessonCategory;

    @Prop({ required: true, default: 'Module 1' })
    moduleTitle: string;

    @Prop({ required: true, default: 1 })
    moduleOrder: number;

    @Prop({ type: [{ type: Types.ObjectId, ref: 'Concept' }] })
    concepts: Types.ObjectId[];
}

export const LessonSchema = SchemaFactory.createForClass(Lesson);
