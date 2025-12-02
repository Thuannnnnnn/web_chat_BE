import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // Tạo user (dùng tạm để test, sau sẽ login bằng username/password)
  @Post('create')
  async create(
    @Body() body: { name: string; username: string; password: string },
  ) {
    return this.usersService.createUser(body);
  }

  @Get(':username')
  async findByUsername(@Param('username') username: string) {
    return this.usersService.findByUsername(username);
  }
}
