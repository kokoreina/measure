import { Injectable } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const fallbackDatabaseUrl =
  'postgresql://postgres:postgres@localhost:5432/p8_dashboard?schema=public';

@Injectable()
export class PrismaService extends PrismaClient {
  constructor() {
    super({
      adapter: new PrismaPg(process.env.DATABASE_URL ?? fallbackDatabaseUrl),
    });
  }
}
