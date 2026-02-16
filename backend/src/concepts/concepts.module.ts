import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Concept, ConceptSchema } from './schemas/concept.schema';
import { ConceptsService } from './concepts.service';
import { ConceptsController } from './concepts.controller';
import { LessonsModule } from '../lessons/lessons.module';

@Module({
    imports: [
        MongooseModule.forFeature([{ name: Concept.name, schema: ConceptSchema }]),
        LessonsModule,
    ],
    controllers: [ConceptsController],
    providers: [ConceptsService],
    exports: [ConceptsService],
})
export class ConceptsModule { }
