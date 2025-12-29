import { ZodError } from 'zod';
import { logger } from '../utils/logger.js';
import { errorPayload } from '../utils/response.js';

// Centralized error handler with structured logging
const errorMiddleware = (err, req, res, next) => {
  let status = err.status || 500;
  let code = err.code || 'INTERNAL_SERVER_ERROR';
  let message = err.message || 'Internal server error';
  let details = err.details;

  if (err instanceof ZodError) {
    status = 400;
    code = 'VALIDATION_ERROR';
    message = 'Validation error';
    details = err.errors.map((e) => ({
      path: e.path?.length ? e.path.join('.') : '(root)',
      message: e.message
    }));
  }

  logger.error(
    {
      err,
      url: req.originalUrl,
      method: req.method,
      status
    },
    message
  );

  res.status(status).json(errorPayload(code, message, details));
};

export default errorMiddleware;
