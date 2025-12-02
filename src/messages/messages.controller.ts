import { Controller, Delete, Get, Query } from '@nestjs/common';
import { MessagesService } from './messages.service';

@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  // GET /messages?limit=100
  @Get()
  async getHistory(@Query('limit') limit?: string) {
    const l = limit ? parseInt(limit, 10) : 100;
    return this.messagesService.findAll(l);
  }
  @Delete()
  async deleteAllMessages() {
    return this.messagesService.deleteMessage();
  }
}
