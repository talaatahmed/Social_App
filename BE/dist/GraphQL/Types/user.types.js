"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserResponseType = void 0;
const graphql_1 = require("graphql");
const Common_1 = require("../../Common");
//Nested Types
const ProfilePictureType = new graphql_1.GraphQLObjectType({
    name: "ProfilePictureType",
    fields: {
        secure_url: { type: graphql_1.GraphQLString },
        public_id: { type: graphql_1.GraphQLString },
    },
});
const OTPType = new graphql_1.GraphQLObjectType({
    name: "OTPType",
    fields: {
        value: { type: graphql_1.GraphQLString },
        expiresAt: { type: graphql_1.GraphQLString },
        otpType: { type: Common_1.OtpTypesEnumType },
    },
});
//Final UserResponseType
exports.UserResponseType = new graphql_1.GraphQLObjectType({
    name: "UserResponseType",
    fields: {
        _id: { type: graphql_1.GraphQLID },
        firstName: { type: graphql_1.GraphQLString },
        lastName: { type: graphql_1.GraphQLString },
        email: { type: graphql_1.GraphQLString },
        password: { type: graphql_1.GraphQLString },
        role: { type: Common_1.RoleEnumType },
        DOB: { type: graphql_1.GraphQLString },
        coverPicture: { type: graphql_1.GraphQLString },
        gender: { type: Common_1.GenderEnumType },
        provider: { type: Common_1.ProviderEnumType },
        googleId: { type: graphql_1.GraphQLString },
        phoneNumber: { type: graphql_1.GraphQLString },
        isVerified: { type: graphql_1.GraphQLBoolean },
        OTPS: { type: new graphql_1.GraphQLList(OTPType) },
        profilePicture: { type: ProfilePictureType },
    },
});
