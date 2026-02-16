import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ConceptDocument = Concept & Document;

class CodeExample {
    @Prop({ required: true })
    code: string;

    @Prop({ required: true })
    explanation: string;
}

@Schema({ timestamps: true })
export class Concept {
    @Prop({ type: Types.ObjectId, ref: 'Lesson', required: true })
    lessonId: Types.ObjectId;

    @Prop({ required: true })
    title: string;

    @Prop({ required: true })
    content: string;

    @Prop({ type: [CodeExample], default: [] })
    codeExamples: CodeExample[];

    @Prop({ required: true })
    order: number;

    @Prop({ type: [{ type: Types.ObjectId, ref: 'Practice' }] })
    practices: Types.ObjectId[];
}

export const ConceptSchema = SchemaFactory.createForClass(Concept);
