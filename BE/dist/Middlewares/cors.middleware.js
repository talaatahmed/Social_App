"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.corsOptions = void 0;
const whiteList = process.env.WHITE_LISTED_ORIGINS || "";
exports.corsOptions = {
    origin: function (origin, callback) {
        // console.log("the origin is => ", origin);
        if (whiteList.includes(origin) || "undefined" || null) {
            callback(null, true);
        }
        else {
            callback(new Error("Not allowed by CORS"));
        }
    },
};
