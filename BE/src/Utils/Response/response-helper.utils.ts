import { IFailResponse, ISuccessResponse } from "../../Common";

export function SuccessResponse<T>(
  message = "Your Request is processed successfully",
  statusCode = 200,
  data?: T
): ISuccessResponse<T> {
  return {
    meta: {
      statusCode,
      success: true,
    },
    data: {
      message,
      data,
    },
  };
}

export function FailedResponse(message = "Your Request is faild", statusCode = 500, error?: object): IFailResponse {
  return {
    meta: {
      statusCode,
      success: false,
    },
    error: {
      message,
      context: error,
    },
  };
}
