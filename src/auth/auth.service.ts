import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { SignUpDto } from './dto/signUpUser.dto';
import * as bcrypt from 'bcrypt';
import { SignInDto } from './dto/signIn.dto';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService) {}

  async login(dto: SignInDto) {
    // Buscar el usuario por su email
    const user = await this.prisma.user.findUnique({
      where: {
        email: dto.email,
      },
    });

    // Si el usuario no existe, lanzar una excepción
    if (!user) {
      throw new ForbiddenException('Credenciales incorrectas');
    }

    // Comparar la contraseña proporcionada con el hash almacenado
    const passwordMatches = await bcrypt.compare(
      dto.passwordHash,
      user.passwordHash,
    );

    // Si las contraseñas no coinciden, lanzar una excepción
    if (!passwordMatches) {
      throw new ForbiddenException('Credenciales incorrectas');
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash, ...userWithoutPassword } = user;

    // Retornar el usuario si las credenciales son correctas
    return { message: 'Inicio de sesión exitoso!', userWithoutPassword };
  }

  async registerUser(dto: SignUpDto) {
    try {
      const hashed = await bcrypt.hash(dto.passwordHash, 10);
      const user = await this.prisma.user.create({
        data: {
          ...dto,
          passwordHash: hashed,
        },
      });

      if (!user) throw new ForbiddenException('User registration failed');

      return { message: 'Registro exitoso!', user };
    } catch (error) {
      console.log(error.message);
      throw new ForbiddenException(error.message);
    }
  }
}
