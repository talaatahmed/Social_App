"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BlackListedTokenRepository = void 0;
const base_repository_1 = require("./base.repository");
class BlackListedTokenRepository extends base_repository_1.BaseRepository {
    constructor(blackListTokenModl) {
        super(blackListTokenModl);
        this.blackListTokenModl = blackListTokenModl;
    }
}
exports.BlackListedTokenRepository = BlackListedTokenRepository;
