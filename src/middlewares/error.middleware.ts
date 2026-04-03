import { Request, Response, NextFunction } from "express";
import axios from "axios";
import { logger } from "../config/logger";
import { sendError } from "../utils/api-response";

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (axios.isAxiosError(err)) {
    const status = err.response?.status || 502;
    const message = err.response?.data?.message || err.message;

    logger.warn(
      { status, method: req.method, path: req.path, githubMessage: message },
      "GitHub API error"
    );

    switch (status) {
      case 401:
        sendError(res, 401, "Invalid or expired GitHub PAT.");
        return;
      case 403:
        sendError(res, 403, "GitHub API rate limit exceeded or access forbidden.");
        return;
      case 404:
        sendError(res, 404, "Requested GitHub resource not found.");
        return;
      case 422:
        sendError(res, 422, message);
        return;
      default:
        sendError(res, status, message);
        return;
    }
  }

  logger.error({ err, method: req.method, path: req.path }, "Unhandled error");

  sendError(res, 500, "An unexpected error occurred processing your request.");
};


