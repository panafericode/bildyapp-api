import { AppError } from "../utils/AppError.js";

export const errorHandler = (error, _req, res, _next) => {
  console.error("[error-handler]", error);

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      ok: false,
      message: error.message,
      details: error.details
    });
  }

  if (error?.name === "MongoServerError" && error?.code === 11000) {
    return res.status(409).json({
      ok: false,
      message: "Resource already exists",
      details: error.keyValue
    });
  }

  if (error?.name === "MulterError") {
    return res.status(400).json({
      ok: false,
      message: error.message
    });
  }

  if (error?.message === "Only images are allowed") {
    return res.status(400).json({
      ok: false,
      message: error.message
    });
  }

  return res.status(500).json({
    ok: false,
    message: "Internal server error"
  });
};
