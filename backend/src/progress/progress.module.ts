import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Progress, ProgressSchema } from './schemas/progress.schema';
import { ProgressService } from './progress.service';
import { ProgressController } from './progress.controller';
import { UsersModule } from '../users/users.module';
import { Lesson, LessonSchema } from '../lessons/schemas/lesson.schema';
import { Concept, ConceptSchema } from '../concepts/schemas/concept.schema';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: Progress.name, schema: ProgressSchema },
            { name: Lesson.name, schema: LessonSchema },
            { name: Concept.name, schema: ConceptSchema },
        ]),
        UsersModule,
    ],
    controllers: [ProgressController],
    providers: [ProgressService],
    exports: [ProgressService],
})
export class ProgressModule { }
