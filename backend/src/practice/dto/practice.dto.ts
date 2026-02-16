import { IsString, IsNotEmpty, IsEnum, IsArray, ValidateNested, IsOptional, IsMongoId } from 'class-validator';
import { Type } from 'class-transformer';
import { PracticeType, Difficulty } from '../schemas/practice.schema';

class TestCaseDto {
    input: any;
    expectedOutput: any;
}

export class CreatePracticeDto {
    @IsMongoId()
    conceptId: string;

    @IsEnum(PracticeType)
    type: PracticeType;

    @IsString()
    @IsNotEmpty()
    question: string;

    @IsString()
    @IsOptional()
    starterCode?: string;

    @IsString()
    @IsOptional()
    expectedOutput?: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => TestCaseDto)
    @IsOptional()
    testCases?: TestCaseDto[];

    @IsArray()
    @IsOptional()
    hints?: string[];

    @IsEnum(Difficulty)
    difficulty: Difficulty;
}

export class SubmitPracticeDto {
    @IsMongoId()
    practiceId: string;

    @IsString()
    @IsOptional()
    userCode?: string;

    @IsString()
    @IsOptional()
    userAnswer?: string;
}
