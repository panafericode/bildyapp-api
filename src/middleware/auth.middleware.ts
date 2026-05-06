import jwt, { type JwtPayload } from "jsonwebtoken";
import { config } from "../config/index.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";

export const authMiddleware = async (
  req: import("express").Request,
  _res: import("express").Response,
  next: import("express").NextFunction
) => {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) {
      return next(AppError.unauthorized("Missing authorization token"));
    }

    const payload = jwt.verify(token, config.jwtAccessSecret) as JwtPayload;
    const userId = typeof payload.sub === "string" ? payload.sub : String(payload.sub);
    const user = await User.findById(userId);
    if (!user || user.deleted) {
      return next(AppError.unauthorized("Invalid user"));
    }

    req.user = user;
    return next();
  } catch (_error) {
    return next(AppError.unauthorized("Invalid or expired token"));
  }
};

export const authorize =
  (...roles: string[]) =>
  (req: import("express").Request, _res: import("express").Response, next: import("express").NextFunction) => {
    if (!req.user) {
      return next(AppError.unauthorized("Authentication required"));
    }
    if (!roles.includes(req.user.role)) {
      return next(AppError.forbidden("You do not have permission"));
    }
    return next();
  };
