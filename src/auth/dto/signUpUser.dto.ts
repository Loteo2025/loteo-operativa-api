import { User as UserModel } from '@prisma/client';
import {
  IsEmail,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class SignUpDto {
  @IsEmail()
  email: UserModel['email'];

  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @MaxLength(32, { message: 'La contraseña no debe exceder 32 caracteres' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).*$/, {
    message:
      'La contraseña debe incluir al menos una mayúscula, una minúscula, un número y un carácter especial',
  })
  passwordHash: UserModel['passwordHash'];

  @IsString()
  @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres' })
  firstName: UserModel['firstName'];

  @IsString()
  @MinLength(2, { message: 'El apellido debe tener al menos 2 caracteres' })
  lastNameFirst: UserModel['lastNameFirst'];

  @IsString()
  province: UserModel['province'];

  @IsString()
  locality: UserModel['locality'];

  @IsString()
  role: 'USER' | 'USER_ADMIN' | 'ADMIN';

  @IsString()
  address: UserModel['address'];
}
