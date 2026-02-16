import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Lesson, LessonSchema } from '../lessons/schemas/lesson.schema';
import { Concept, ConceptSchema } from '../concepts/schemas/concept.schema';
import { Practice, PracticeSchema } from '../practice/schemas/practice.schema';
import { LessonSeedService } from './lesson-seed.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Lesson.name, schema: LessonSchema },
      { name: Concept.name, schema: ConceptSchema },
      { name: Practice.name, schema: PracticeSchema },
    ]),
  ],
  providers: [LessonSeedService],
})
export class SeedModule {}
