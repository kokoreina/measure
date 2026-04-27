import {
  Controller,
  Param,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UserRole } from '@prisma/client';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import type { AuthenticatedRequest } from '../auth/interfaces/authenticated-request.interface';
import type { UploadedCsvFile } from './types/uploaded-file.type';
import { UploadsService } from './uploads.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.USER)
@UseInterceptors(FileInterceptor('file'))
@Controller('uploads/:projectId')
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  @Post('test-cases')
  uploadTestCases(
    @Param('projectId') projectId: string,
    @UploadedFile() file: UploadedCsvFile | undefined,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.uploadsService.uploadTestCases(projectId, file, request.user);
  }

  @Post('test-executions')
  uploadTestExecutions(
    @Param('projectId') projectId: string,
    @UploadedFile() file: UploadedCsvFile | undefined,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.uploadsService.uploadTestExecutions(
      projectId,
      file,
      request.user,
    );
  }

  @Post('bugs')
  uploadBugs(
    @Param('projectId') projectId: string,
    @UploadedFile() file: UploadedCsvFile | undefined,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.uploadsService.uploadBugs(projectId, file, request.user);
  }

  @Post('code-coverage')
  uploadCodeCoverage(
    @Param('projectId') projectId: string,
    @UploadedFile() file: UploadedCsvFile | undefined,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.uploadsService.uploadCodeCoverage(
      projectId,
      file,
      request.user,
    );
  }
}
