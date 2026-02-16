import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Practice, PracticeSchema } from './schemas/practice.schema';
import { PracticeService } from './practice.service';
import { PracticeController } from './practice.controller';
import { ConceptsModule } from '../concepts/concepts.module';
import { ExecutionModule } from '../execution/execution.module';

@Module({
    imports: [
        MongooseModule.forFeature([{ name: Practice.name, schema: PracticeSchema }]),
        ConceptsModule,
        ExecutionModule,
    ],
    controllers: [PracticeController],
    providers: [PracticeService],
    exports: [PracticeService],
})
export class PracticeModule { }
