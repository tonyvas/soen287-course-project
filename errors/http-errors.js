class HTTPError extends Error {};

class BadRequestError extends HTTPError {};
class UnauthorizedError extends BadRequestError {};
class ForbiddenError extends BadRequestError {};
class NotFoundError extends BadRequestError {};

class InternalServerError extends HTTPError {};

module.exports = {
    HTTPError, BadRequestError, InternalServerError,
    UnauthorizedError, ForbiddenError, NotFoundError
}