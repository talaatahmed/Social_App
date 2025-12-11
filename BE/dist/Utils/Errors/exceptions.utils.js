"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConflictException = exports.NotFoundException = exports.ForbiddenException = exports.UnauthorizedException = exports.BadRequestException = void 0;
const http_exception_utils_1 = require("./http-exception.utils");
class BadRequestException extends http_exception_utils_1.HttpException {
    constructor(message, error) {
        super(message, 400, error);
    }
}
exports.BadRequestException = BadRequestException;
class UnauthorizedException extends http_exception_utils_1.HttpException {
    constructor(message, error) {
        super(message, 401, error);
    }
}
exports.UnauthorizedException = UnauthorizedException;
class ForbiddenException extends http_exception_utils_1.HttpException {
    constructor(message, error) {
        super(message, 403, error);
    }
}
exports.ForbiddenException = ForbiddenException;
class NotFoundException extends http_exception_utils_1.HttpException {
    constructor(message, error) {
        super(message, 404, error);
    }
}
exports.NotFoundException = NotFoundException;
class ConflictException extends http_exception_utils_1.HttpException {
    constructor(message, error) {
        super(message, 409, error);
    }
}
exports.ConflictException = ConflictException;
