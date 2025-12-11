"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validationMiddleware = void 0;
const Utils_1 = require("../Utils");
const validationMiddleware = (schema) => {
    return (req, res, next) => {
        var _a;
        const reqKey = ["body", "params", "query", "headers"];
        const validationErrors = [];
        for (const key of reqKey) {
            if (schema[key]) {
                const result = schema[key].safeParse(req[key]);
                if (!result.success) {
                    const issues = (_a = result.error.issues) === null || _a === void 0 ? void 0 : _a.map((issue) => ({
                        path: issue.path,
                        message: issue.message,
                    }));
                    validationErrors.push({ key, issues });
                }
            }
        }
        if (validationErrors.length)
            throw new Utils_1.BadRequestException(" ZOD validation falid ... ", { validationErrors });
        next();
    };
};
exports.validationMiddleware = validationMiddleware;
