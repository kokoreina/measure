import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, UserRole } from '@prisma/client';
import { randomBytes, scryptSync } from 'crypto';

const fallbackDatabaseUrl =
  'postgresql://postgres:postgres@localhost:5432/p8_dashboard?schema=public';

const prisma = new PrismaClient({
  adapter: new PrismaPg(process.env.DATABASE_URL ?? fallbackDatabaseUrl),
});

const adminEmail = process.env.ADMIN_EMAIL ?? 'admin@p8.local';
const adminFullName = process.env.ADMIN_FULL_NAME ?? 'System Administrator';
const adminPassword = process.env.ADMIN_PASSWORD ?? 'change-me';

function hashPassword(password) {
  if (password.startsWith('scrypt$')) {
    return password;
  }

  const salt = randomBytes(16).toString('base64url');
  const n = 16384;
  const r = 8;
  const p = 1;
  const key = scryptSync(password, salt, 64, { N: n, r, p });

  return `scrypt$${n}$${r}$${p}$${salt}$${key.toString('base64url')}`;
}

async function main() {
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      fullName: adminFullName,
      password: hashPassword(adminPassword),
      role: UserRole.ADMIN,
    },
    create: {
      email: adminEmail,
      fullName: adminFullName,
      password: hashPassword(adminPassword),
      role: UserRole.ADMIN,
    },
  });

  console.log(`Seeded default ADMIN account: ${adminEmail}`);
}

main()
  .catch((error) => {
    console.error('Failed to seed database.', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
