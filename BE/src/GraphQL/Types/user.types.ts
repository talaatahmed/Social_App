import { GraphQLBoolean, GraphQLID, GraphQLList, GraphQLObjectType, GraphQLString } from "graphql";

import { OtpTypesEnumType, RoleEnumType, GenderEnumType, ProviderEnumType } from "../../Common";

//Nested Types
const ProfilePictureType = new GraphQLObjectType({
  name: "ProfilePictureType",
  fields: {
    secure_url: { type: GraphQLString },
    public_id: { type: GraphQLString },
  },
});

const OTPType = new GraphQLObjectType({
  name: "OTPType",
  fields: {
    value: { type: GraphQLString },
    expiresAt: { type: GraphQLString },
    otpType: { type: OtpTypesEnumType },
  },
});

//Final UserResponseType
export const UserResponseType = new GraphQLObjectType({
  name: "UserResponseType",
  fields: {
    _id: { type: GraphQLID },

    firstName: { type: GraphQLString },
    lastName: { type: GraphQLString },
    email: { type: GraphQLString },
    password: { type: GraphQLString },

    role: { type: RoleEnumType },
    DOB: { type: GraphQLString },
    coverPicture: { type: GraphQLString },

    gender: { type: GenderEnumType },
    provider: { type: ProviderEnumType },
    googleId: { type: GraphQLString },
    phoneNumber: { type: GraphQLString },
    isVerified: { type: GraphQLBoolean },

    OTPS: { type: new GraphQLList(OTPType) },

    profilePicture: { type: ProfilePictureType },
  },
});
