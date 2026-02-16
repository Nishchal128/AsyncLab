import { Controller, Get, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { PracticeService } from './practice.service';
import { CreatePracticeDto, SubmitPracticeDto } from './dto/practice.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('practice')
export class PracticeController {
    constructor(private practiceService: PracticeService) { }

    @Get()
    async findAll() {
        return this.practiceService.findAll();
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        return this.practiceService.findById(id);
    }

    @Post()
    @UseGuards(JwtAuthGuard)
    async create(@Body() createPracticeDto: CreatePracticeDto) {
        return this.practiceService.create(createPracticeDto);
    }

    @Post('submit')
    @UseGuards(JwtAuthGuard)
    async submit(
        @Body() submitPracticeDto: SubmitPracticeDto,
        @CurrentUser() user: any,
    ) {
        return this.practiceService.submit(submitPracticeDto, user.userId);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard)
    async delete(@Param('id') id: string) {
        return this.practiceService.delete(id);
    }
}
