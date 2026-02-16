import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ConceptsService } from './concepts.service';
import { CreateConceptDto, UpdateConceptDto } from './dto/concept.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@Controller('concepts')
export class ConceptsController {
    constructor(private conceptsService: ConceptsService) { }

    @Get()
    async findAll(@Query('lessonId') lessonId?: string) {
        if (lessonId) {
            return this.conceptsService.findByLesson(lessonId);
        }
        return this.conceptsService.findAll();
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        return this.conceptsService.findById(id);
    }

    @Post()
    @UseGuards(JwtAuthGuard)
    async create(@Body() createConceptDto: CreateConceptDto) {
        return this.conceptsService.create(createConceptDto);
    }

    @Put(':id')
    @UseGuards(JwtAuthGuard)
    async update(@Param('id') id: string, @Body() updateConceptDto: UpdateConceptDto) {
        return this.conceptsService.update(id, updateConceptDto);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard)
    async delete(@Param('id') id: string) {
        return this.conceptsService.delete(id);
    }
}
