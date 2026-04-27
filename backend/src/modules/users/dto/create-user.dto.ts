import { UserRole } from '@prisma/client';

export class CreateUserDto {
  email: string;
  fullName: string;
  password: string;
  role: UserRole;
}
