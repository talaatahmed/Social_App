"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sayHelloArgsType = void 0;
const graphql_1 = require("graphql");
exports.sayHelloArgsType = {
    name: { type: graphql_1.GraphQLString, description: "the name of the person" },
    age: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLInt), description: "the age of the person" },
};
