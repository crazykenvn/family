import { ZodError } from 'zod';
import { sendError } from './response.js';

const formatZodError = (err) =>
  err.errors.map((e) => ({
    path: e.path?.length ? e.path.join('.') : '(root)',
    message: e.message
  }));

const handleZodError = (err, res) =>
  sendError(res, 400, 'VALIDATION_ERROR', 'Validation error', formatZodError(err));

export const validateBody = (schema) => (req, res, next) => {
  try {
    const parsed = schema.parse(req.body);
    req.body = parsed;
    return next();
  } catch (err) {
    if (err instanceof ZodError) {
      return handleZodError(err, res);
    }
    return next(err);
  }
};

export const validateParams = (schema) => (req, res, next) => {
  try {
    const parsed = schema.parse(req.params);
    req.params = parsed;
    return next();
  } catch (err) {
    if (err instanceof ZodError) {
      return handleZodError(err, res);
    }
    return next(err);
  }
};

export const validateQuery = (schema) => (req, res, next) => {
  try {
    const parsed = schema.parse(req.query);
    req.query = parsed;
    return next();
  } catch (err) {
    if (err instanceof ZodError) {
      return handleZodError(err, res);
    }
    return next(err);
  }
};
