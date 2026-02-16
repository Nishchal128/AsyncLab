import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PracticeDocument = Practice & Document;

export enum PracticeType {
    PREDICT_OUTPUT = 'predict-output',
    FIX_CODE = 'fix-code',
    WRITE_CODE = 'write-code',
}

export enum Difficulty {
    EASY = 'easy',
    MEDIUM = 'medium',
    HARD = 'hard',
}

class TestCase {
    @Prop({ type: Object })
    input: any;

    @Prop({ type: Object })
    expectedOutput: any;
}

@Schema({ timestamps: true })
export class Practice {
    @Prop({ type: Types.ObjectId, ref: 'Concept', required: true })
    conceptId: Types.ObjectId;

    @Prop({ required: true, enum: PracticeType })
    type: PracticeType;

    @Prop({ required: true })
    question: string;

    @Prop()
    starterCode?: string;

    @Prop()
    expectedOutput?: string;

    @Prop({ type: [TestCase], default: [] })
    testCases?: TestCase[];

    @Prop({ type: [String], default: [] })
    hints?: string[];

    @Prop({ required: true, enum: Difficulty })
    difficulty: Difficulty;
}

export const PracticeSchema = SchemaFactory.createForClass(Practice);
