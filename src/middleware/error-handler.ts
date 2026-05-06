import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError.js";
import { slackService } from "../services/slack.service.js";

const reportIf5xx = async (error: unknown, req: Request, statusCode: number) => {
  if (statusCode < 500) {
    return;
  }

  const err = error as Error & { stack?: string };
  await slackService.send5xxLog({
    route: req.originalUrl || req.url,
    method: req.method,
    errorMessage: err?.message || "Unknown server error",
    stackTrace: err?.stack || "No stack trace available"
  });
};

export const errorHandler = async (
  error: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  console.error("[error-handler]", error);

  if (error instanceof AppError) {
    await reportIf5xx(error, req, error.statusCode);
    return res.status(error.statusCode).json({
      ok: false,
      message: error.message,
      details: error.details
    });
  }

  const mongoErr = error as { name?: string; code?: number; keyValue?: unknown };
  if (mongoErr?.name === "MongoServerError" && mongoErr?.code === 11000) {
    return res.status(409).json({
      ok: false,
      message: "Resource already exists",
      details: mongoErr.keyValue
    });
  }

  if (mongoErr?.name === "MulterError") {
    const multerErr = error as Error;
    return res.status(400).json({
      ok: false,
      message: multerErr.message
    });
  }

  const genericErr = error as Error;
  if (genericErr?.message === "Only images are allowed") {
    return res.status(400).json({
      ok: false,
      message: genericErr.message
    });
  }

  await reportIf5xx(error, req, 500);
  return res.status(500).json({
    ok: false,
    message: "Internal server error"
  });
};
