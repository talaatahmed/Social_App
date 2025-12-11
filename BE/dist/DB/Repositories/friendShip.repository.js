"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FriendShipRepository = void 0;
const Models_1 = require("../Models");
const base_repository_1 = require("./base.repository");
class FriendShipRepository extends base_repository_1.BaseRepository {
    constructor() {
        super(Models_1.FriendshipModel);
    }
}
exports.FriendShipRepository = FriendShipRepository;
