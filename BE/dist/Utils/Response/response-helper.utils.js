"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SuccessResponse = SuccessResponse;
exports.FailedResponse = FailedResponse;
function SuccessResponse(message = "Your Request is processed successfully", statusCode = 200, data) {
    return {
        meta: {
            statusCode,
            success: true,
        },
        data: {
            message,
            data,
        },
    };
}
function FailedResponse(message = "Your Request is faild", statusCode = 500, error) {
    return {
        meta: {
            statusCode,
            success: false,
        },
        error: {
            message,
            context: error,
        },
    };
}
