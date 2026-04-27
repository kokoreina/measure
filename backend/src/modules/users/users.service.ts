import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthService } from '../auth/auth.service';
import { PasswordService } from '../auth/password.service';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly authService: AuthService,
    private readonly passwordService: PasswordService,
  ) {}

  async findAll() {
    const users = await this.prisma.user.findMany({
      include: {
        _count: {
          select: {
            ownedProjects: true,
            uploads: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return users.map((user) => ({
      ...this.authService.toPublicUser(user),
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      activity: {
        ownedProjects: user._count.ownedProjects,
        uploads: user._count.uploads,
      },
    }));
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        ownedProjects: {
          orderBy: { createdAt: 'desc' },
          take: 5,
          select: {
            id: true,
            name: true,
            createdAt: true,
          },
        },
        uploads: {
          orderBy: { createdAt: 'desc' },
          take: 10,
          select: {
            id: true,
            dataType: true,
            fileName: true,
            importedRows: true,
            warningCount: true,
            createdAt: true,
          },
        },
        _count: {
          select: {
            ownedProjects: true,
            uploads: true,
          },
        },
      },
    });
    if (!user) {
      throw new NotFoundException('Không tìm thấy người dùng');
    }

    return {
      ...this.authService.toPublicUser(user),
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      activity: {
        ownedProjects: user._count.ownedProjects,
        uploads: user._count.uploads,
        recentProjects: user.ownedProjects,
        recentUploads: user.uploads,
      },
    };
  }

  async create(dto: CreateUserDto) {
    this.validateCreateUser(dto);

    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });
    if (existingUser) {
      throw new ConflictException('Email đã tồn tại');
    }

    const user = await this.prisma.user.create({
      data: {
        email: dto.email.toLowerCase(),
        fullName: dto.fullName.trim(),
        password: await this.passwordService.hash(dto.password),
        role: dto.role,
      },
    });

    return this.authService.toPublicUser(user);
  }

  async remove(id: string, currentUserId?: string) {
    if (id === currentUserId) {
      throw new BadRequestException('Bạn không thể xóa tài khoản của chính mình');
    }

    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException('Không tìm thấy người dùng');
    }

    await this.prisma.user.delete({ where: { id } });

    return { deleted: true };
  }

  private validateCreateUser(dto: CreateUserDto) {
    if (!dto.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dto.email)) {
      throw new BadRequestException('Email hợp lệ là bắt buộc');
    }
    if (!dto.fullName?.trim()) {
      throw new BadRequestException('Họ và tên là bắt buộc');
    }
    if (!dto.password || dto.password.length < 8) {
      throw new BadRequestException('Mật khẩu phải có ít nhất 8 ký tự');
    }
    if (![UserRole.ADMIN, UserRole.USER].includes(dto.role)) {
      throw new BadRequestException('Vai trò phải là quản trị viên hoặc người dùng');
    }
  }
}
