import { FilterQuery, Model, ProjectionType, QueryOptions, Types, UpdateQuery } from "mongoose";

export abstract class BaseRepository<T> {
  constructor(private model: Model<T>) {}

  async createNewDocument(document: Partial<T>): Promise<T> {
    return await this.model.create(document);
  }

  async findOneDocument(
    filters: FilterQuery<T>,
    projection?: ProjectionType<T>,
    options?: QueryOptions<T>
  ): Promise<T | null> {
    return await this.model.findOne(filters, projection, options);
  }

  async findDocumentById(
    id: Types.ObjectId,
    projection?: ProjectionType<T>,
    options?: QueryOptions<T>
  ): Promise<T | null> {
    return await this.model.findById(id, projection, options);
  }

  async findDocumentByIdAndUpdate(
    id: Types.ObjectId,
    update: UpdateQuery<Partial<T>> | Partial<T>,
    options?: QueryOptions<T>
  ): Promise<T | null> {
    return await this.model.findByIdAndUpdate(id, update, options);
  }

  async deleteDocumentById(id: Types.ObjectId | string): Promise<T | null> {
    return await this.model.findByIdAndDelete(id);
  }

  async updateOneDocument(
    filter: FilterQuery<T>,
    update?: UpdateQuery<T>,
    options?: QueryOptions<T>
  ): Promise<T | null> {
    return await this.model.findOneAndUpdate(filter, update, options);
  }

  async updateDocumentById(
    id: Types.ObjectId,
    update: UpdateQuery<Partial<T>> | Partial<T>,
    options?: QueryOptions<T>
  ): Promise<T | null> {
    return await this.model.findByIdAndUpdate(id, update, options);
  }

  async findDocuments(
    filter: FilterQuery<T> = {},
    projection?: ProjectionType<T>,
    options?: QueryOptions<T>
  ): Promise<T[] | []> {
    return await this.model.find(filter, projection, options);
  }

  updateMultipleDocuments() {}

  deleteOneDocument() {}

  delteMultipleDocuments() {}

  findAndUpdateDocument() {}

  findAndDeleteDocument() {}
}
