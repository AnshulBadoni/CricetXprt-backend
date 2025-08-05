import { Server, Socket } from "socket.io";
import { pub, sub } from "./resdisPubSub";
import { createAdapter } from "@socket.io/redis-adapter";
import jwt from "jsonwebtoken";
import Conversation from "../Schemas/Conversation";
import Message from "../Schemas/Message";
import User from "../Schemas/User";

let io: Server;
const userSockets: Map<string, string> = new Map();

interface AuthenticatedSocket extends Socket {
  userId?: string;
  username?: string;
  chunks?: Record<string, string[]>;
}

export const initializeSocket = (httpServer: any) => {
  io = new Server(httpServer, {
    cors: {
      origin: "*",
      credentials: true,
      methods: ["GET", "POST"]
    },
    path: "/socket.io",
    pingTimeout: 60000,
    pingInterval: 25000,
    maxHttpBufferSize: 1e8
  });

  io.adapter(createAdapter(pub, sub));

  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error("Authentication error: No token provided"));

      const decoded = jwt.verify(token, process.env.secretKey!) as any;
      const user = await User.findById(decoded.id);

      if (!user) return next(new Error("Authentication error: User not found"));

      socket.userId = user._id.toString();
      socket.username = user.username;
      next();
    } catch (err) {
      next(new Error("Authentication failed"));
    }
  });

  io.on("connection", async (socket: AuthenticatedSocket) => {
    console.log(`User connected: ${socket.username}`);
    if (socket.userId) userSockets.set(socket.userId, socket.id);

    socket.on("joinRoom", async ({ roomId, roomType }) => {
      const roomStr = roomId.toString();
      socket.join(roomStr);

      if (roomType === "direct") {
        const [userId1, userId2] = roomStr.replace("direct-", "").split("-");

        let convo = await Conversation.findOne({
          $or: [
            { initiatorId: userId1, receiverId: userId2 },
            { initiatorId: userId2, receiverId: userId1 }
          ]
        });

        if (!convo) {
          convo = await Conversation.create({ initiatorId: userId1, receiverId: userId2 });
        }

        const messages = await Message.find({ conversationId: convo._id })
          .populate("sender", "username avatar")
          .sort({ createdAt: 1 });

        socket.emit("messageHistory", { messages, roomType });
      }
    });

    socket.on("sendMessage", async (data) => {
      const { roomId, roomType, content, senderId } = data;

      if (senderId !== socket.userId) {
        return socket.emit("error", { message: "Unauthorized" });
      }

      let convo = await Conversation.findOne({
        $or: [
          { initiatorId: senderId, receiverId: data.receiverId },
          { initiatorId: data.receiverId, receiverId: senderId }
        ]
      });

      if (!convo) {
        convo = await Conversation.create({ initiatorId: senderId, receiverId: data.receiverId });
      }

      const newMsg = await Message.create({
        content,
        senderId,
        conversationId: convo._id,
        messageType: data.messageType || "TEXT",
        fileName: data.fileName,
        fileSize: data.fileSize,
        replyToId: data.replyToId
      });

      const populated = await Message.findById(newMsg._id)
        .populate("sender", "username avatar")
        .populate({
          path: "replyTo",
          populate: { path: "sender", select: "username avatar" }
        });

      io.to(roomId.toString()).emit("newMessage", populated);
    });

    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.username}`);
      if (socket.userId) userSockets.delete(socket.userId);
    });
  });

  return io;
};