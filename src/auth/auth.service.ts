import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { User } from 'src/users/schemas/user.schema';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}
  async validateUser(username: string): Promise<User> {
    const user = await this.usersService.findByUsername(username);
    if (!user) throw new UnauthorizedException('User not found');
    return user;
  }

  async login(username: string) {
    const user = await this.validateUser(username);
    const payload = { username: user.username };
    return {
      token: this.jwtService.sign(payload),
      user: {
        name: user.name,
        username: user.username,
      },
    };
  }
}
