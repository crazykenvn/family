export const errorPayload = (code, message, details) => {
  const payload = {
    error: {
      code: code || 'INTERNAL_SERVER_ERROR',
      message: message || 'Internal server error'
    }
  };

  if (details !== undefined) {
    payload.error.details = details;
  }

  return payload;
};

export const sendError = (res, status, code, message, details) =>
  res.status(status).json(errorPayload(code, message, details));

export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status || 500;
    this.code = code || 'INTERNAL_SERVER_ERROR';
    this.details = details;
  }
}
