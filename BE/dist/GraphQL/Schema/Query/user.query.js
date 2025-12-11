"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserQuery = void 0;
const graphql_1 = require("graphql");
const user_types_1 = require("../../Types/user.types");
const user_resolvers_1 = __importDefault(require("../../Resolvers/user.resolvers"));
class UserQuery {
    constructor() {
        this.userResolve = new user_resolvers_1.default();
    }
    resgister() {
        return {
            listUsers: {
                type: new graphql_1.GraphQLList(user_types_1.UserResponseType),
                resolve: this.userResolve.listUsers,
            },
        };
    }
}
exports.UserQuery = UserQuery;
exports.default = new UserQuery();
