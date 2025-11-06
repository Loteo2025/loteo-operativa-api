import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { SignUpDto } from './dto/signUpUser.dto';
import * as bcrypt from 'bcrypt';
import { SignInDto } from './dto/signIn.dto';
import { generateRefreshToken, hashToken } from './token.utils';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, passwordHash: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (user && (await bcrypt.compare(passwordHash, user.passwordHash))) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { passwordHash, ...result } = user;
      return result;
    }
    return null;
  }

  async login(signInDto: SignInDto) {
    const user = await this.validateUser(
      signInDto.email,
      signInDto.passwordHash,
    );
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { sub: user.id, email: user.email, role: user.role };

    const accessToken = this.jwtService.signAsync(payload, {
      secret: process.env.JWT_ACCESS_SECRET,
      expiresIn: parseInt(process.env.JWT_ACCESS_EXPIRES_IN || '3600', 10),
    });

    const rawRefreshToken = generateRefreshToken();
    const hashedRefreshToken = hashToken(rawRefreshToken);

    const expiresAt = new Date(
      Date.now() + this.msToMs(process.env.JWT_REFRESH_EXPIRES_IN || '7d'),
    );

    await this.prisma.refreshToken.create({
      data: {
        tokenHash: hashedRefreshToken,
        expiresAt,
        user: {
          connect: {
            id: user.id,
          },
        },
      },
    });

    return {
      accessToken: await accessToken,
      refreshToken: rawRefreshToken,
    };
  }

  async refresh(userId: string, rawRefreshToken: string) {
    const refreshHash = hashToken(rawRefreshToken);
    const tokenRecord = await this.prisma.refreshToken.findFirst({
      where: {
        userId,
        tokenHash: refreshHash,
        revoked: false,
        expiresAt: { gt: new Date() },
      },
    });

    if (!tokenRecord) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    await this.prisma.refreshToken.update({
      where: { id: tokenRecord.id },
      data: {
        revoked: true,
      },
    });

    const newRaw = generateRefreshToken();
    const newHash = hashToken(newRaw);
    const expiresAt = new Date(
      Date.now() + this.msToMs(process.env.JWT_REFRESH_EXPIRES_IN || '7d'),
    );

    await this.prisma.refreshToken.create({
      data: {
        tokenHash: newHash,
        expiresAt,
        user: {
          connect: {
            id: userId,
          },
        },
      },
    });

    const payload = { sub: userId };
    const accessToken = this.jwtService.signAsync(payload, {
      secret: process.env.JWT_ACCESS_SECRET,
      expiresIn: parseInt(process.env.JWT_ACCESS_EXPIRES_IN || '900', 10),
    });

    return {
      accessToken,
      refreshToken: newRaw,
    };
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

  private msToMs(period: string) {
    if (period.endsWith('d'))
      return Number(period.slice(0, -1)) * 24 * 60 * 60 * 1000;

    if (period.endsWith('s')) return Number(period.slice(0, -1)) * 1000;

    return 7 * 24 * 60 * 60 * 1000; // default 7 days
  }
}
