import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Lesson, LessonDocument } from './schemas/lesson.schema';
import { CreateLessonDto, UpdateLessonDto } from './dto/lesson.dto';

@Injectable()
export class LessonsService {
    constructor(
        @InjectModel(Lesson.name) private lessonModel: Model<LessonDocument>,
    ) { }

    async create(createLessonDto: CreateLessonDto): Promise<Lesson> {
        const lesson = new this.lessonModel(createLessonDto);
        return lesson.save();
    }

    async findAll(): Promise<Lesson[]> {
        return this.lessonModel
            .find()
            .populate('concepts')
            .sort({ category: 1, moduleOrder: 1, order: 1 })
            .exec();
    }

    async findById(id: string): Promise<Lesson> {
        const lesson = await this.lessonModel.findById(id).populate('concepts').exec();
        if (!lesson) {
            throw new NotFoundException(`Lesson with ID ${id} not found`);
        }
        return lesson;
    }

    async findByCategory(category: string): Promise<Lesson[]> {
        return this.lessonModel
            .find({ category })
            .populate('concepts')
            .sort({ moduleOrder: 1, order: 1 })
            .exec();
    }

    async update(id: string, updateLessonDto: UpdateLessonDto): Promise<Lesson> {
        const lesson = await this.lessonModel
            .findByIdAndUpdate(id, updateLessonDto, { new: true })
            .exec();
        if (!lesson) {
            throw new NotFoundException(`Lesson with ID ${id} not found`);
        }
        return lesson;
    }

    async delete(id: string): Promise<void> {
        const result = await this.lessonModel.findByIdAndDelete(id).exec();
        if (!result) {
            throw new NotFoundException(`Lesson with ID ${id} not found`);
        }
    }

    async addConcept(lessonId: string, conceptId: string): Promise<Lesson> {
        const lesson = await this.lessonModel
            .findByIdAndUpdate(
                lessonId,
                { $push: { concepts: conceptId } },
                { new: true },
            )
            .exec();
        if (!lesson) {
            throw new NotFoundException(`Lesson with ID ${lessonId} not found`);
        }
        return lesson;
    }
}
