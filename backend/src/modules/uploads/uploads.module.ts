import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { MetricsModule } from '../metrics/metrics.module';
import { PrismaModule } from '../../prisma/prisma.module';
import { CsvParserService } from './csv-parser.service';
import { UploadsController } from './uploads.controller';
import { UploadsService } from './uploads.service';

@Module({
  imports: [AuthModule, MetricsModule, PrismaModule],
  controllers: [UploadsController],
  providers: [CsvParserService, UploadsService],
})
export class UploadsModule {}
