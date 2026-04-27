import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AiAnalysisService } from './ai-analysis.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.USER)
@Controller('ai-analysis/:projectId')
export class AiAnalysisController {
  constructor(private readonly aiAnalysisService: AiAnalysisService) {}

  @Post('run')
  run(@Param('projectId') projectId: string) {
    return this.aiAnalysisService.run(projectId);
  }

  @Get('latest')
  getLatest(@Param('projectId') projectId: string) {
    return this.aiAnalysisService.getLatest(projectId);
  }
}
