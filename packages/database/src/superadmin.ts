import { Permission, Prisma, Role, UserStatus, type PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

export class SuperadminInputError extends Error {}

export async function createSuperadmin(prisma: PrismaClient, emailInput: string, password: string) {
  const email = emailInput.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || email === 'demo@pizcadelmonte.example') {
    throw new SuperadminInputError('Usa un correo válido para la cuenta administrativa.');
  }
  if (password.length < 16 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new SuperadminInputError('La contraseña debe tener al menos 16 caracteres y no superar 72 bytes.');
  }

  const passwordHash = await hash(password, 12);
  try {
    return await prisma.$transaction(async tx => {
      const existingUser = await tx.user.findFirst({
        where: { email: { equals: email, mode: 'insensitive' } },
        select: { id: true },
      });
      if (existingUser) return false;

      const role = await tx.roleModel.upsert({
        where: { name: Role.SUPERADMIN },
        update: {},
        create: {
          name: Role.SUPERADMIN,
          description: 'Rol SUPERADMIN',
          permissions: Object.values(Permission),
          isSystem: true,
        },
        select: { id: true },
      });

      await tx.user.create({
        data: {
          email,
          name: 'Administrador Principal',
          passwordHash,
          status: UserStatus.ACTIVE,
          roles: { create: { roleId: role.id } },
        },
        select: { id: true },
      });
      return true;
    });
  } catch (error) {
    // Two invocations for the same email cannot both create a user.
    if (error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002' &&
      Array.isArray(error.meta?.target) &&
      error.meta.target.includes('email')) return false;
    throw error;
  }
}
