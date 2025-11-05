import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignUpDto } from './dto/signUpUser.dto';
import { SignInDto } from './dto/signIn.dto';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('registerUser')
  async registerUser(@Body() data: SignUpDto) {
    return this.authService.registerUser(data);
  }

  @Post('login')
  async login(@Body() data: SignInDto) {
    return this.authService.login(data);
  }
}
