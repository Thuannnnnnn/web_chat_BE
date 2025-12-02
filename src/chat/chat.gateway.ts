/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { MessagesService } from '../messages/messages.service';

interface MessagePayload {
  message: string;
  senderName: string;
}

interface TypingPayload {
  isTyping: boolean;
  username: string;
}

interface OnlineUser {
  username: string;
  socketId: string;
}

@WebSocketGateway(80, {
  cors: {
    origin: '*',
    credentials: true,
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  private readonly server!: Server;

  private readonly onlineUsers = new Map<string, OnlineUser>();

  constructor(private readonly messagesService: MessagesService) {}

  /** Khi 1 user kết nối socket */
  handleConnection(client: unknown): void {
    if (!(client instanceof Object) || !('handshake' in client)) {
      console.error('Invalid client connection attempt');
      return;
    }

    const socket = client as Socket;
    const username = (socket.handshake.query.username as string) ?? 'Unknown';

    this.onlineUsers.set(socket.id, { username, socketId: socket.id });

    if (this.server) {
      this.server.emit('online_users', this.getOnlineList());
    } else {
      console.error('Server instance is not initialized');
    }

    console.log(`🔌 CONNECTED: ${username} - socket: ${socket.id}`);
  }

  /** Khi 1 user ngắt kết nối */
  handleDisconnect(client: unknown): void {
    if (!(client instanceof Object) || !('id' in client)) {
      console.error('Invalid client disconnection attempt');
      return;
    }

    const socket = client as Socket;
    const user = this.onlineUsers.get(socket.id);

    if (user) {
      console.log(`❌ DISCONNECTED: ${user.username}`);
      this.onlineUsers.delete(socket.id);

      if (this.server) {
        this.server.emit('online_users', this.getOnlineList());
      } else {
        console.error('Server instance is not initialized');
      }
    }
  }

  /** Lấy danh sách user online */
  private getOnlineList(): OnlineUser[] {
    return Array.from(this.onlineUsers.values());
  }

  /** Client gửi message */
  @SubscribeMessage('send_message')
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: MessagePayload,
  ): Promise<void> {
    const saved = await this.messagesService.create(
      payload.senderName,
      payload.message,
    );

    if (this.server) {
      this.server.emit('receive_message', {
        _id: saved._id,
        senderName: saved.senderName,
        message: saved.message,
      });
    } else {
      console.error('Server instance is not initialized');
    }
  }

  /** Client gõ phím */
  @SubscribeMessage('typing')
  handleTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: TypingPayload,
  ): void {
    const user = this.onlineUsers.get(client.id);
    if (!user) return;

    if (this.server) {
      this.server.emit('typing_status', {
        username: user.username,
        isTyping: payload.isTyping,
      });
    } else {
      console.error('Server instance is not initialized');
    }
  }
}
