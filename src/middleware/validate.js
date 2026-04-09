import { AppError } from "../utils/AppError.js";

export const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return next(AppError.badRequest("Validation error", result.error.flatten()));
  }
  req.body = result.data;
  return next();
};
