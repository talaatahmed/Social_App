export interface IMetaResponse {
  statusCode: number;
  success: boolean;
}

export interface IDataResponse<T> {
  message: string;
  data?: T;
}

export interface IErrorResponse {
  message: string;
  context?: object;
}

export interface ISuccessResponse<T> {
  meta: IMetaResponse;
  data?: IDataResponse<T>;
}

export interface IFailResponse {
  meta: IMetaResponse;
  error?: IErrorResponse;
}
