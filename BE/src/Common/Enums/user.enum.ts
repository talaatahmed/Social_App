import { GraphQLEnumType } from "graphql";

enum RoleEnum {
  USER = "user",
  ADMIN = "admin",
}

enum GenderEnum {
  MALE = "male",
  FEMALE = "female",
  OTHER = "other",
}

enum ProviderEnum {
  GOOGLE = "google",
  LOCAL = "local",
}

enum OtpTypesEnum {
  CONFIRMATION = "confirmation",
  RESET_PASSWORD = "reset-password",
}

enum FriendShipStatusEnum {
  PENDING = "pending",
  ACCEPTED = "accepted",
  REJECTED = "rejected",
}

const RoleEnumType = new GraphQLEnumType({
  name: "RoleEnum",
  values: {
    USER: { value: "user" },
    ADMIN: { value: "admin" },
  },
});

const GenderEnumType = new GraphQLEnumType({
  name: "GenderEnum",
  values: {
    MALE: { value: "male" },
    FEMALE: { value: "female" },
    OTHER: { value: "other" },
  },
});

const ProviderEnumType = new GraphQLEnumType({
  name: "ProviderEnum",
  values: {
    GOOGLE: { value: "google" },
    LOCAL: { value: "local" },
  },
});

const OtpTypesEnumType = new GraphQLEnumType({
  name: "OtpTypesEnum",
  values: {
    CONFIRMATION: { value: "confirmation" },
    RESET_PASSWORD: { value: "reset-password" },
  },
});

export {
  RoleEnum,
  GenderEnum,
  ProviderEnum,
  OtpTypesEnum,
  FriendShipStatusEnum,
  RoleEnumType,
  GenderEnumType,
  ProviderEnumType,
  OtpTypesEnumType,
};
