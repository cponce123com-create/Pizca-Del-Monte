import { PrismaClient } from '@prisma/client';
import { createSuperadmin, SuperadminInputError } from './superadmin';

async function main() {
  const email = process.env.ADMIN_BOOTSTRAP_EMAIL;
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD;

  if (!process.env.DATABASE_URL?.trim() || !email || !password) {
    console.error('Configura DATABASE_URL, ADMIN_BOOTSTRAP_EMAIL y ADMIN_BOOTSTRAP_PASSWORD antes de ejecutar este comando.');
    process.exitCode = 1;
    return;
  }

  const prisma = new PrismaClient();
  try {
    if (await createSuperadmin(prisma, email, password)) {
      console.log('Cuenta SUPERADMIN creada.');
    } else {
      console.error('Ya existe una cuenta con ese correo. No se modificaron su contraseña ni sus roles.');
      process.exitCode = 1;
    }
  } catch (error) {
    // Do not print raw connection errors or inputs that may contain secrets.
    if (error instanceof SuperadminInputError) {
      console.error(error.message);
    } else {
      console.error('No se pudo crear el superadmin. Verifica la conexión a PostgreSQL y el esquema de la base seleccionada.');
    }
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

void main();
