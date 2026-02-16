import { IsMongoId, IsBoolean, IsOptional, IsNumber, Min, Max } from 'class-validator';

export class UpdateProgressDto {
    @IsMongoId()
    conceptId: string;

    @IsBoolean()
    @IsOptional()
    completed?: boolean;

    @IsMongoId()
    @IsOptional()
    practiceId?: string;

    @IsNumber()
    @Min(0)
    @Max(100)
    @IsOptional()
    score?: number;
}
