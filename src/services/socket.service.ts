import jwt, { type JwtPayload } from "jsonwebtoken";
import { Server } from "socket.io";
import type { Server as HttpServer } from "node:http";
import { config } from "../config/index.js";
import { User } from "../models/User.js";
import { notificationService } from "./notification.service.js";

let ioInstance: Server | null = null;

const getTokenFromSocket = (socket: import("socket.io").Socket) => {
  const authToken = socket.handshake.auth?.token as string | undefined;
  if (authToken) {
    return authToken.startsWith("Bearer ") ? authToken.slice(7) : authToken;
  }

  const header = String(socket.handshake.headers?.authorization || "");
  if (header.startsWith("Bearer ")) {
    return header.slice(7);
  }

  return null;
};

export const initSocket = (httpServer: HttpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: "*"
    }
  });

  io.use(async (socket, next) => {
    try {
      const token = getTokenFromSocket(socket);
      if (!token) {
        return next(new Error("Unauthorized: missing token"));
      }

      const payload = jwt.verify(token, config.jwtAccessSecret) as JwtPayload;
      const userId = typeof payload.sub === "string" ? payload.sub : String(payload.sub);
      const user = await User.findById(userId);

      if (!user || user.deleted || !user.company) {
        return next(new Error("Unauthorized: invalid user/company"));
      }

      socket.user = user;
      socket.companyRoom = user.company.toString();
      return next();
    } catch (_error) {
      return next(new Error("Unauthorized: invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    if (socket.companyRoom) {
      socket.join(socket.companyRoom);
    }
  });

  notificationService.on("client:new", (payload: { companyId: { toString: () => string } }) => {
    io.to(payload.companyId.toString()).emit("client:new", payload);
  });

  notificationService.on("project:new", (payload: { companyId: { toString: () => string } }) => {
    io.to(payload.companyId.toString()).emit("project:new", payload);
  });

  notificationService.on("deliverynote:new", (payload: { companyId: { toString: () => string } }) => {
    io.to(payload.companyId.toString()).emit("deliverynote:new", payload);
  });

  notificationService.on("deliverynote:signed", (payload: { companyId: { toString: () => string } }) => {
    io.to(payload.companyId.toString()).emit("deliverynote:signed", payload);
  });

  ioInstance = io;
  return io;
};

export const getSocket = () => ioInstance;
