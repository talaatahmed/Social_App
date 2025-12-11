"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MainSchema2 = exports.MainSchema = void 0;
const graphql_1 = require("graphql");
const user_query_1 = __importDefault(require("./Schema/Query/user.query"));
exports.MainSchema = new graphql_1.GraphQLSchema({
    query: new graphql_1.GraphQLObjectType({
        name: "QueryMainSchema",
        description: "This is the query main schema",
        fields: Object.assign({}, user_query_1.default.resgister()),
    }),
    mutation: new graphql_1.GraphQLObjectType({
        name: "MutatioMainSchema",
        description: "This is mutatuin main schema",
        fields: {
            mutationHello: {
                type: graphql_1.GraphQLInt,
                resolve: () => {
                    return 123456;
                },
            },
        },
    }),
});
exports.MainSchema2 = new graphql_1.GraphQLSchema({
    query: new graphql_1.GraphQLObjectType({
        name: "QueryMainSchema",
        description: "This is the query main schema",
        fields: {
            sayHello: {
                type: new graphql_1.GraphQLObjectType({
                    name: "sayHelloResponseType",
                    fields: {
                        name: { type: graphql_1.GraphQLString, description: "the name of the person" },
                        age: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLInt), description: "the age of the person" },
                        id: { type: graphql_1.GraphQLInt },
                    },
                }),
                args: {
                    name: { type: graphql_1.GraphQLString, description: "the name of the person" },
                    age: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLInt), description: "the age of the person" },
                },
                resolve: (__, args, context) => {
                    console.log("context ===>", context);
                    return Object.assign(Object.assign({}, args), { id: 8 });
                },
            },
            sayNumber: {
                type: graphql_1.GraphQLInt,
                resolve: () => {
                    return 456789;
                },
            },
        },
    }),
    mutation: new graphql_1.GraphQLObjectType({
        name: "MutatioMainSchema",
        description: "This is mutatuin main schema",
        fields: {
            mutationHello: {
                type: graphql_1.GraphQLInt,
                resolve: () => {
                    return 123456;
                },
            },
        },
    }),
});
