import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Message, MessageDocument } from './schemas/message.schema';

@Injectable()
export class MessagesService {
  constructor(
    @InjectModel(Message.name) private msgModel: Model<MessageDocument>,
  ) {}

  async create(senderName: string, message: string) {
    const doc = new this.msgModel({ senderName, message });
    return doc.save();
  }

  async findAll(limit = 100) {
    return this.msgModel.find().sort({ createdAt: 1 }).limit(limit).exec();
  }
  async deleteMessage() {
    return this.msgModel.deleteMany({}).exec();
  }
}
