import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service.js';
import * as bcrypt from 'bcrypt';
import { UserRole } from '../users/entities/user.entity.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (user && (await bcrypt.compare(pass, user.password))) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: any) {
    const payload = { email: user.email, sub: user.id, rol: user.rol };
    return {
      access_token: this.jwtService.sign(payload),
      user,
    };
  }

  /**
   * Registro público: SIEMPRE fuerza rol ESTUDIANTE.
   * Rechaza cualquier intento de inyectar roles privilegiados.
   */
  async register(createUserDto: any) {
    const nombre = createUserDto.nombre ?? createUserDto.name;
    if (!nombre || !String(nombre).trim()) {
      throw new ConflictException('El nombre es obligatorio');
    }

    // Bloqueo estricto: ignorar y rechazar cualquier rol privilegiado enviado
    const rawRol = createUserDto.rol ?? createUserDto.role;
    if (rawRol !== undefined && rawRol !== null && String(rawRol).trim() !== '') {
      const normalized = String(rawRol).trim().toUpperCase();
      const privileged = ['ADMIN', 'PROFESOR', 'SUPER_ADMIN', 'ADMINISTRADOR'];
      if (privileged.includes(normalized) || privileged.includes(String(rawRol).trim().toLowerCase())) {
        throw new ConflictException(
          'No está permitido asignar roles privilegiados desde el registro público. El registro es solo para estudiantes.',
        );
      }
    }

    const payload = {
      nombre: String(nombre).trim(),
      email: createUserDto.email,
      password: createUserDto.password,
      rol: UserRole.ESTUDIANTE, // Forzado siempre
    };

    try {
      const newUser = await this.usersService.create(payload);
      const { password, ...result } = newUser as any;
      return {
        message: 'Estudiante registrado exitosamente',
        user: result,
      };
    } catch (error: any) {
      if (error && error.code === '23505') {
        throw new ConflictException('El correo electrónico ya se encuentra registrado.');
      }
      if (error instanceof ConflictException) throw error;
      console.error('Error desconocido en registro:', error);
      throw error;
    }
  }
}
