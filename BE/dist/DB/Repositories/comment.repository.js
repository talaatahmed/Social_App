"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentRepository = void 0;
const Models_1 = require("../Models");
const base_repository_1 = require("./base.repository");
class CommentRepository extends base_repository_1.BaseRepository {
    constructor() {
        super(Models_1.CommentModel);
    }
}
exports.CommentRepository = CommentRepository;
