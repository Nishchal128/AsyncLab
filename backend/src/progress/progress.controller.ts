import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ProgressService } from './progress.service';
import { UpdateProgressDto } from './dto/progress.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('progress')
export class ProgressController {
    constructor(private progressService: ProgressService) { }

    @Get('user')
    @UseGuards(JwtAuthGuard)
    async getUserProgress(@CurrentUser() user: any) {
        return this.progressService.getUserProgress(user.userId);
    }

    @Get('concept/:conceptId')
    @UseGuards(JwtAuthGuard)
    async getConceptProgress(
        @Param('conceptId') conceptId: string,
        @CurrentUser() user: any,
    ) {
        return this.progressService.getConceptProgress(user.userId, conceptId);
    }

    @Get('stats')
    @UseGuards(JwtAuthGuard)
    async getStats(@CurrentUser() user: any) {
        return this.progressService.getStats(user.userId);
    }

    @Get('learning-path')
    @UseGuards(JwtAuthGuard)
    async getLearningPath(@CurrentUser() user: any) {
        return this.progressService.getLearningPath(user.userId);
    }

    @Get('dashboard')
    @UseGuards(JwtAuthGuard)
    async getDashboard(@CurrentUser() user: any) {
        return this.progressService.getDashboard(user.userId);
    }

    @Post('update')
    @UseGuards(JwtAuthGuard)
    async updateProgress(
        @Body() updateProgressDto: UpdateProgressDto,
        @CurrentUser() user: any,
    ) {
        return this.progressService.updateProgress(user.userId, updateProgressDto);
    }
}
