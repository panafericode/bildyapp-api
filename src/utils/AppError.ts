export class AppError extends Error {
  statusCode: number;

  details: unknown;

  constructor(message: string, statusCode = 500, details: unknown = null) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.details = details;
  }

  static badRequest(message = "Bad request", details: unknown = null) {
    return new AppError(message, 400, details);
  }

  static unauthorized(message = "Unauthorized", details: unknown = null) {
    return new AppError(message, 401, details);
  }

  static forbidden(message = "Forbidden", details: unknown = null) {
    return new AppError(message, 403, details);
  }

  static notFound(message = "Not found", details: unknown = null) {
    return new AppError(message, 404, details);
  }

  static conflict(message = "Conflict", details: unknown = null) {
    return new AppError(message, 409, details);
  }

  static tooManyRequests(message = "Too many requests", details: unknown = null) {
    return new AppError(message, 429, details);
  }
}
