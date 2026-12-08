/**
 * Secure Initial Administrator Bootstrap CLI
 *
 * Usage:
 *   npx tsx scripts/create-admin.ts --email admin@bonpara.org --name "System Administrator" --password "YourStrongPassword123!"
 *
 * Or via environment variables:
 *   ADMIN_EMAIL=admin@bonpara.org ADMIN_NAME="System Administrator" ADMIN_PASSWORD="..." npx tsx scripts/create-admin.ts
 */
import { PrismaClient } from '@prisma/client';
import { hashPassword, validatePasswordStrength } from '../lib/auth/password';

const prisma = new PrismaClient();

function parseArgs() {
  const args = process.argv.slice(2);
  const map: Record<string, string> = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith('--') && i + 1 < args.length) {
      map[args[i].slice(2)] = args[i + 1];
      i++;
    }
  }
  return {
    email: (map.email || process.env.ADMIN_EMAIL || process.env.INITIAL_ADMIN_EMAIL || '').trim().toLowerCase(),
    name: (map.name || process.env.ADMIN_NAME || process.env.INITIAL_ADMIN_NAME || 'Super Administrator').trim(),
    password: map.password || process.env.ADMIN_PASSWORD || process.env.INITIAL_ADMIN_PASSWORD || '',
    role: (map.role || 'SUPER_ADMIN').trim().toUpperCase(),
  };
}

async function main() {
  const { email, name, password, role: roleName } = parseArgs();

  if (!email || !email.includes('@')) {
    console.error('Error: Valid --email (or ADMIN_EMAIL) is required.');
    process.exit(1);
  }

  const strengthErr = validatePasswordStrength(password);
  if (strengthErr) {
    console.error(`Error: Weak password. ${strengthErr}`);
    process.exit(1);
  }

  const role = await prisma.role.findUnique({ where: { name: roleName } });
  if (!role) {
    console.error(`Error: Role "${roleName}" not found. Run "npx prisma db seed" first.`);
    process.exit(1);
  }

  const passwordHash = await hashPassword(password);

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      name,
      passwordHash,
      isActive: true,
    },
    create: {
      email,
      name,
      passwordHash,
      isActive: true,
    },
  });

  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: user.id,
        roleId: role.id,
      },
    },
    update: {},
    create: {
      userId: user.id,
      roleId: role.id,
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: user.id,
      userEmail: user.email,
      action: 'BOOTSTRAP_ADMIN',
      module: 'users',
      recordId: user.id,
      summary: `Provisioned ${roleName} administrator account (${user.email}) via CLI`,
    },
  });

  console.log(`Administrator ready: ${user.email} (${roleName})`);
}

main()
  .catch((err) => {
    console.error('Failed to create admin user:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
