import { IsString, IsNotEmpty, IsEnum, IsNumber, IsArray, ValidateNested, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';
import { LessonCategory } from '../schemas/lesson.schema';

export class CreateLessonDto {
    @IsString()
    @IsNotEmpty()
    title: string;

    @IsString()
    @IsNotEmpty()
    description: string;

    @IsNumber()
    order: number;

    @IsEnum(LessonCategory)
    category: LessonCategory;

    @IsString()
    @IsOptional()
    moduleTitle?: string;

    @IsNumber()
    @IsOptional()
    moduleOrder?: number;
}

export class UpdateLessonDto {
    @IsString()
    @IsOptional()
    title?: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsNumber()
    @IsOptional()
    order?: number;

    @IsEnum(LessonCategory)
    @IsOptional()
    category?: LessonCategory;

    @IsString()
    @IsOptional()
    moduleTitle?: string;

    @IsNumber()
    @IsOptional()
    moduleOrder?: number;
}
