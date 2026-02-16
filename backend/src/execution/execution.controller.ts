import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ExecutionService } from './execution.service';
import { ExecuteCodeDto } from './dto/execution.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@Controller('execution')
export class ExecutionController {
    constructor(private executionService: ExecutionService) { }

    @Post('run')
    @UseGuards(JwtAuthGuard)
    async executeCode(@Body() executeCodeDto: ExecuteCodeDto) {
        return this.executionService.executeCode(executeCodeDto.code);
    }
}
