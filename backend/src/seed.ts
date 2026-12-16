import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { UsersService } from './users/users.service.js';
import { UserRole } from './users/entities/user.entity.js';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);

  const email = process.env.SUPER_ADMIN_EMAIL || 'superadmin@asistencia.local';
  const password = process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin123!';
  const nombre = process.env.SUPER_ADMIN_NOMBRE || 'Super Administrador';

  try {
    const existe = await usersService.findByEmail(email);
    if (existe) {
      console.log(`✅ SUPER_ADMIN ya existe: ${email}`);
    } else {
      await usersService.create({
        nombre,
        email,
        password,
        rol: UserRole.SUPER_ADMIN,
      });
      console.log('✅ SUPER_ADMIN creado con éxito.');
      console.log(`📧 Correo: ${email}`);
      console.log(`🔑 Contraseña: ${password}`);
    }
  } catch (error) {
    console.error('❌ Error creando el SUPER_ADMIN:', error);
  }
  await app.close();
}

bootstrap();
