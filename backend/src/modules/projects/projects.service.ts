import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthenticatedUser } from '../auth/interfaces/authenticated-user.interface';
import { CreateProjectDto } from './dto/create-project.dto';

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateProjectDto, user: AuthenticatedUser) {
    if (!dto.name?.trim()) {
      throw new BadRequestException('Tên dự án là bắt buộc');
    }

    return this.prisma.project.create({
      data: {
        name: dto.name.trim(),
        description: dto.description?.trim() || null,
        ownerId: user.id,
      },
    });
  }

  async findAll(user: AuthenticatedUser) {
    return this.prisma.project.findMany({
      where: user.role === UserRole.ADMIN ? undefined : { ownerId: user.id },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, user: AuthenticatedUser) {
    const project = await this.prisma.project.findFirst({
      where: {
        id,
        ...(user.role === UserRole.ADMIN ? {} : { ownerId: user.id }),
      },
    });
    if (!project) {
      throw new NotFoundException('Không tìm thấy dự án');
    }

    return project;
  }

  async remove(id: string, user: AuthenticatedUser) {
    await this.findOne(id, user);
    await this.prisma.project.delete({ where: { id } });

    return { deleted: true };
  }
}
