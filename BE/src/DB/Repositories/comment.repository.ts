import { IComment } from "../../Common";
import { CommentModel } from "../Models";
import { BaseRepository } from "./base.repository";

export class CommentRepository extends BaseRepository<IComment> {
  constructor() {
    super(CommentModel);
  }
}
