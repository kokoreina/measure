import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { MetricsService } from './metrics.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.USER)
@Controller('metrics/:projectId')
export class MetricsController {
  constructor(private readonly metricsService: MetricsService) {}

  @Post('calculate')
  calculate(@Param('projectId') projectId: string) {
    return this.metricsService.calculate(projectId);
  }

  @Get('latest')
  getLatest(@Param('projectId') projectId: string) {
    return this.metricsService.getLatest(projectId);
  }
}
