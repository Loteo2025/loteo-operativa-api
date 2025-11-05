import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class SignInDto {
  @ApiProperty({ required: true })
  @IsEmail()
  @IsNotEmpty({ message: 'El email no debe estar vacío' })
  email: string;

  @ApiProperty({ required: true })
  @IsString()
  @IsNotEmpty({ message: 'La contraseña no debe estar vacía' })
  passwordHash: string;
}
