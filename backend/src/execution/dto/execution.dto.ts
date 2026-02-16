import { IsString, IsNotEmpty } from 'class-validator';

export class ExecuteCodeDto {
    @IsString()
    @IsNotEmpty()
    code: string;
}
