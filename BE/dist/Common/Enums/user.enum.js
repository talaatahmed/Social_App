"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OtpTypesEnumType = exports.ProviderEnumType = exports.GenderEnumType = exports.RoleEnumType = exports.FriendShipStatusEnum = exports.OtpTypesEnum = exports.ProviderEnum = exports.GenderEnum = exports.RoleEnum = void 0;
const graphql_1 = require("graphql");
var RoleEnum;
(function (RoleEnum) {
    RoleEnum["USER"] = "user";
    RoleEnum["ADMIN"] = "admin";
})(RoleEnum || (exports.RoleEnum = RoleEnum = {}));
var GenderEnum;
(function (GenderEnum) {
    GenderEnum["MALE"] = "male";
    GenderEnum["FEMALE"] = "female";
    GenderEnum["OTHER"] = "other";
})(GenderEnum || (exports.GenderEnum = GenderEnum = {}));
var ProviderEnum;
(function (ProviderEnum) {
    ProviderEnum["GOOGLE"] = "google";
    ProviderEnum["LOCAL"] = "local";
})(ProviderEnum || (exports.ProviderEnum = ProviderEnum = {}));
var OtpTypesEnum;
(function (OtpTypesEnum) {
    OtpTypesEnum["CONFIRMATION"] = "confirmation";
    OtpTypesEnum["RESET_PASSWORD"] = "reset-password";
})(OtpTypesEnum || (exports.OtpTypesEnum = OtpTypesEnum = {}));
var FriendShipStatusEnum;
(function (FriendShipStatusEnum) {
    FriendShipStatusEnum["PENDING"] = "pending";
    FriendShipStatusEnum["ACCEPTED"] = "accepted";
    FriendShipStatusEnum["REJECTED"] = "rejected";
})(FriendShipStatusEnum || (exports.FriendShipStatusEnum = FriendShipStatusEnum = {}));
const RoleEnumType = new graphql_1.GraphQLEnumType({
    name: "RoleEnum",
    values: {
        USER: { value: "user" },
        ADMIN: { value: "admin" },
    },
});
exports.RoleEnumType = RoleEnumType;
const GenderEnumType = new graphql_1.GraphQLEnumType({
    name: "GenderEnum",
    values: {
        MALE: { value: "male" },
        FEMALE: { value: "female" },
        OTHER: { value: "other" },
    },
});
exports.GenderEnumType = GenderEnumType;
const ProviderEnumType = new graphql_1.GraphQLEnumType({
    name: "ProviderEnum",
    values: {
        GOOGLE: { value: "google" },
        LOCAL: { value: "local" },
    },
});
exports.ProviderEnumType = ProviderEnumType;
const OtpTypesEnumType = new graphql_1.GraphQLEnumType({
    name: "OtpTypesEnum",
    values: {
        CONFIRMATION: { value: "confirmation" },
        RESET_PASSWORD: { value: "reset-password" },
    },
});
exports.OtpTypesEnumType = OtpTypesEnumType;
