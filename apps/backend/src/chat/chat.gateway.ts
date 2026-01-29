import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from "@nestjs/websockets";
import { Inject, forwardRef, UseFilters } from "@nestjs/common";
import { Server, Socket } from "socket.io";
import { ChatService } from "./chat.service";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { WsExceptionsFilter } from "../common/filters/ws-exceptions.filter";

@WebSocketGateway({
  cors: {
    // 开发环境允许所有，生产环境只允许指定域名
    origin:
      process.env.NODE_ENV === "production"
        ? process.env.CORS_ORIGIN?.split(",") || [
            "https://rubin.green",
            "https://www.rubin.green",
          ]
        : "*",
    credentials: true,
  },
  namespace: "chat",
  // 允许自定义 Socket.IO 路径 (例如 /ws)
  // 默认为 /socket.io
  path: process.env.SOCKET_PATH || "/socket.io",
})
@UseFilters(WsExceptionsFilter)
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(
    @Inject(forwardRef(() => ChatService))
    private readonly chatService: ChatService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService
  ) {}

  notifyMessagesRead(conversationId: number, readerId: number) {
    this.server.to(`conversation_${conversationId}`).emit("messagesRead", {
      conversationId,
      readerId,
      readAt: new Date(),
    });
  }

  async handleConnection(client: Socket) {
    try {
      // Extract token from auth header or query
      const token =
        client.handshake.auth?.token ||
        client.handshake.query?.token ||
        client.handshake.headers.authorization?.replace("Bearer ", "");

      if (!token) {
        console.log(`Client ${client.id} rejected: No token provided`);
        client.emit("error", { message: "Authentication required" });
        client.disconnect();
        return;
      }

      // Verify JWT token
      const payload = await this.jwtService.verifyAsync(token as string, {
        secret: this.configService.get<string>("JWT_ACCESS_SECRET"),
      });

      const userId = payload.sub;

      // Store user info in socket data
      client.data.user = {
        userId,
        email: payload.email,
        username: payload.username,
      };

      console.log(
        `User ${userId} (${payload.username}) connected: ${client.id}`
      );
      client.join(`user_${userId}`);
    } catch (error) {
      console.log(`Client ${client.id} rejected: Invalid token`);
      client.emit("error", { message: "Invalid or expired token" });
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const user = client.data?.user;
    if (user) {
      console.log(`User ${user.userId} disconnected: ${client.id}`);
    } else {
      console.log(`Client disconnected: ${client.id}`);
    }
  }

  @SubscribeMessage("sendMessage")
  async handleMessage(
    @MessageBody()
    payload: {
      receiverId: number;
      content: string;
      tempId?: string;
    },
    @ConnectedSocket() client: Socket
  ) {
    const user = client.data?.user;
    if (!user) {
      return { error: "Not authenticated" };
    }

    try {
      const savedMessage = await this.chatService.sendMessage(
        user.userId,
        payload.receiverId,
        payload.content
      );

      // Emit to receiver
      this.server
        .to(`user_${payload.receiverId}`)
        .emit("newMessage", savedMessage);

      return savedMessage;
    } catch (error: any) {
      // 主动发送 exception 事件给客户端，包含实际错误消息
      const errorMessage = error.message || "发送消息失败";
      client.emit("exception", {
        status: "error",
        message: errorMessage,
      });
      return { error: errorMessage };
    }
  }

  @SubscribeMessage("joinConversation")
  handleJoinConversation(
    @MessageBody() conversationId: number,
    @ConnectedSocket() client: Socket
  ) {
    const user = client.data?.user;
    if (!user) {
      return { error: "Not authenticated" };
    }

    client.join(`conversation_${conversationId}`);
    return { event: "joinedConversation", conversationId };
  }

  @SubscribeMessage("startChat")
  async handleStartChat(
    @MessageBody() payload: { user2Id: number },
    @ConnectedSocket() client: Socket
  ) {
    const user = client.data?.user;
    if (!user) {
      return { error: "Not authenticated" };
    }

    const conv = await this.chatService.getOrCreateConversation(
      user.userId,
      payload.user2Id
    );
    client.join(`conversation_${conv.id}`);
    return conv;
  }
}
