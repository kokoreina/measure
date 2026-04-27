import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { User, UserRole } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { AuthenticatedUser } from './interfaces/authenticated-user.interface';
import { JwtTokenService } from './jwt-token.service';
import { PasswordService } from './password.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtTokenService: JwtTokenService,
    private readonly passwordService: PasswordService,
  ) {}

  async register(dto: RegisterDto) {
    this.validateRegistration(dto);
    const email = dto.email.toLowerCase();

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });
    if (existingUser) {
      throw new ConflictException('Email đã tồn tại');
    }

    const user = await this.prisma.user.create({
      data: {
        email,
        fullName: dto.fullName.trim(),
        password: await this.passwordService.hash(dto.password),
        role: UserRole.USER,
      },
    });

    return this.toPublicUser(user);
  }

  async login(dto: LoginDto) {
    if (!dto.email || !dto.password) {
      throw new BadRequestException('Email và mật khẩu là bắt buộc');
    }

    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });
    if (!user?.password) {
      throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
    }

    const passwordMatches = await this.passwordService.verify(
      dto.password,
      user.password,
    );
    if (!passwordMatches) {
      throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
    }

    if (!this.passwordService.isHashed(user.password)) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { password: await this.passwordService.hash(dto.password) },
      });
    }

    const token = this.jwtTokenService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      ...token,
      tokenType: 'Bearer',
      user: this.toPublicUser(user),
    };
  }

  async getCurrentUser(userId: string): Promise<AuthenticatedUser> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) {
      throw new UnauthorizedException('Token không hợp lệ');
    }

    return this.toPublicUser(user);
  }

  toPublicUser(user: User): AuthenticatedUser {
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    };
  }

  private validateRegistration(dto: RegisterDto) {
    if (dto.role && dto.role !== UserRole.USER) {
      throw new BadRequestException('Đăng ký chỉ hỗ trợ tài khoản người dùng');
    }
    if (!dto.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dto.email)) {
      throw new BadRequestException('Email hợp lệ là bắt buộc');
    }
    if (!dto.fullName?.trim()) {
      throw new BadRequestException('Họ và tên là bắt buộc');
    }
    if (!dto.password || dto.password.length < 8) {
      throw new BadRequestException('Mật khẩu phải có ít nhất 8 ký tự');
    }
  }
}
