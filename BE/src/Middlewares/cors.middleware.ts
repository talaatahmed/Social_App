import { CorsOptions } from "cors";

const whiteList: string = process.env.WHITE_LISTED_ORIGINS || "";

export const corsOptions: CorsOptions = {
  origin: function (origin, callback) {
    // console.log("the origin is => ", origin);
    if ((whiteList as string).includes(origin as string) || "undefined" || null) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
};
