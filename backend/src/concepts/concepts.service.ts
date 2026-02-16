import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Concept, ConceptDocument } from './schemas/concept.schema';
import { CreateConceptDto, UpdateConceptDto } from './dto/concept.dto';
import { LessonsService } from '../lessons/lessons.service';

@Injectable()
export class ConceptsService {
    constructor(
        @InjectModel(Concept.name) private conceptModel: Model<ConceptDocument>,
        private lessonsService: LessonsService,
    ) { }

    async create(createConceptDto: CreateConceptDto): Promise<Concept> {
        const concept = new this.conceptModel(createConceptDto);
        const savedConcept = await concept.save();

        // Add concept to lesson
        await this.lessonsService.addConcept(
            createConceptDto.lessonId,
            savedConcept._id.toString(),
        );

        return savedConcept;
    }

    async findAll(): Promise<Concept[]> {
        return this.conceptModel.find().populate('practices').sort({ order: 1 }).exec();
    }

    async findById(id: string): Promise<Concept> {
        const concept = await this.conceptModel.findById(id).populate('practices').exec();
        if (!concept) {
            throw new NotFoundException(`Concept with ID ${id} not found`);
        }
        return concept;
    }

    async findByLesson(lessonId: string): Promise<Concept[]> {
        return this.conceptModel.find({ lessonId }).populate('practices').sort({ order: 1 }).exec();
    }

    async update(id: string, updateConceptDto: UpdateConceptDto): Promise<Concept> {
        const concept = await this.conceptModel
            .findByIdAndUpdate(id, updateConceptDto, { new: true })
            .exec();
        if (!concept) {
            throw new NotFoundException(`Concept with ID ${id} not found`);
        }
        return concept;
    }

    async delete(id: string): Promise<void> {
        const result = await this.conceptModel.findByIdAndDelete(id).exec();
        if (!result) {
            throw new NotFoundException(`Concept with ID ${id} not found`);
        }
    }

    async addPractice(conceptId: string, practiceId: string): Promise<Concept> {
        const concept = await this.conceptModel
            .findByIdAndUpdate(
                conceptId,
                { $push: { practices: practiceId } },
                { new: true },
            )
            .exec();
        if (!concept) {
            throw new NotFoundException(`Concept with ID ${conceptId} not found`);
        }
        return concept;
    }
}
