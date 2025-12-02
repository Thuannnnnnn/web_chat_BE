import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    UsersModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'secretKey', // key bí mật
      signOptions: { expiresIn: '1d' }, // token sống 1 ngày
    }),
  ],
  providers: [AuthService],
  controllers: [AuthController],
})
export class AuthModule {}
