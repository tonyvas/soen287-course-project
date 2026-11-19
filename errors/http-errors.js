// Custom error names for HTTP-related errors
class HTTPError extends Error {};

// Client errors
class BadRequestError extends HTTPError {};
class UnauthorizedError extends BadRequestError {};
class ForbiddenError extends BadRequestError {};
class NotFoundError extends BadRequestError {};

// Server errors
class InternalServerError extends HTTPError {};

module.exports = {
    HTTPError, BadRequestError, InternalServerError,
    UnauthorizedError, ForbiddenError, NotFoundError
}