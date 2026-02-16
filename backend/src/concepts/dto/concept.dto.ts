import { IsString, IsNotEmpty, IsNumber, IsArray, ValidateNested, IsOptional, IsMongoId } from 'class-validator';
import { Type } from 'class-transformer';

class CodeExampleDto {
    @IsString()
    @IsNotEmpty()
    code: string;

    @IsString()
    @IsNotEmpty()
    explanation: string;
}

export class CreateConceptDto {
    @IsMongoId()
    lessonId: string;

    @IsString()
    @IsNotEmpty()
    title: string;

    @IsString()
    @IsNotEmpty()
    content: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CodeExampleDto)
    @IsOptional()
    codeExamples?: CodeExampleDto[];

    @IsNumber()
    order: number;
}

export class UpdateConceptDto {
    @IsString()
    @IsOptional()
    title?: string;

    @IsString()
    @IsOptional()
    content?: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CodeExampleDto)
    @IsOptional()
    codeExamples?: CodeExampleDto[];

    @IsNumber()
    @IsOptional()
    order?: number;
}
