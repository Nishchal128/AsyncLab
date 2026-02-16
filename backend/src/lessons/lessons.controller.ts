import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { LessonsService } from './lessons.service';
import { CreateLessonDto, UpdateLessonDto } from './dto/lesson.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@Controller('lessons')
export class LessonsController {
    constructor(private lessonsService: LessonsService) { }

    @Get()
    async findAll(@Query('category') category?: string) {
        if (category) {
            return this.lessonsService.findByCategory(category);
        }
        return this.lessonsService.findAll();
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        return this.lessonsService.findById(id);
    }

    @Post()
    @UseGuards(JwtAuthGuard)
    async create(@Body() createLessonDto: CreateLessonDto) {
        return this.lessonsService.create(createLessonDto);
    }

    @Put(':id')
    @UseGuards(JwtAuthGuard)
    async update(@Param('id') id: string, @Body() updateLessonDto: UpdateLessonDto) {
        return this.lessonsService.update(id, updateLessonDto);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard)
    async delete(@Param('id') id: string) {
        return this.lessonsService.delete(id);
    }
}
