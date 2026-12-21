export class AppError extends Error {
  constructor(message, statusCode, code, details) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export class BadRequestError extends AppError {
  constructor(message = "Bad Request", details, code = "BAD_REQUEST") {
    super(message, 400, code, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Unauthorized", details, code = "UNAUTHORIZED") {
    super(message, 401, code, details);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Forbidden", details, code = "FORBIDDEN") {
    super(message, 403, code, details);
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Resource Not Found", details, code = "NOT_FOUND") {
    super(message, 404, code, details);
  }
}

export class ConflictError extends AppError {
  constructor(message = "Resource Conflict", details, code = "CONFLICT") {
    super(message, 409, code, details);
  }
}

export class TooManyRequestsError extends AppError {
  constructor(message = "Too Many Requests", retryAfter, details, code = "TOO_MANY_REQUESTS") {
    super(message, 429, code, details);
    this.retryAfter = retryAfter;
  }
}
