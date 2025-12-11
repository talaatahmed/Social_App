import { FilterQuery, PaginateOptions } from "mongoose";
import { IPost } from "../../Common";
import { PostModel } from "../Models";
import { BaseRepository } from "./base.repository";

export class PostRepository extends BaseRepository<IPost> {
  constructor() {
    super(PostModel);
  }

  async countDocuments() {
    return await PostModel.countDocuments();
  }

  async postPagination(filter?: FilterQuery<IPost>, options?: PaginateOptions) {
    return await PostModel.paginate(filter, options);
  }
}
