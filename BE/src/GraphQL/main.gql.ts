import { GraphQLInt, GraphQLNonNull, GraphQLObjectType, GraphQLSchema, GraphQLString } from "graphql";
import userQuery from "./Schema/Query/user.query";

export const MainSchema = new GraphQLSchema({
  query: new GraphQLObjectType({
    name: "QueryMainSchema",
    description: "This is the query main schema",
    fields: {
      //spreading for user query
      ...userQuery.resgister(),
      //spreading for post query
      //spreading for comment query
      //spreading for react query
    },
  }),
  mutation: new GraphQLObjectType({
    name: "MutatioMainSchema",
    description: "This is mutatuin main schema",
    fields: {
      mutationHello: {
        type: GraphQLInt,
        resolve: () => {
          return 123456;
        },
      },
    },
  }),
});

export const MainSchema2 = new GraphQLSchema({
  query: new GraphQLObjectType({
    name: "QueryMainSchema",
    description: "This is the query main schema",
    fields: {
      sayHello: {
        type: new GraphQLObjectType({
          name: "sayHelloResponseType",
          fields: {
            name: { type: GraphQLString, description: "the name of the person" },
            age: { type: new GraphQLNonNull(GraphQLInt), description: "the age of the person" },
            id: { type: GraphQLInt },
          },
        }),
        args: {
          name: { type: GraphQLString, description: "the name of the person" },
          age: { type: new GraphQLNonNull(GraphQLInt), description: "the age of the person" },
        },
        resolve: (__, args, context) => {
          console.log("context ===>", context);
          return { ...args, id: 8 };
        },
      },
      sayNumber: {
        type: GraphQLInt,
        resolve: () => {
          return 456789;
        },
      },
    },
  }),
  mutation: new GraphQLObjectType({
    name: "MutatioMainSchema",
    description: "This is mutatuin main schema",
    fields: {
      mutationHello: {
        type: GraphQLInt,
        resolve: () => {
          return 123456;
        },
      },
    },
  }),
});
