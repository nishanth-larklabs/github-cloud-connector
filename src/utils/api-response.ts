import { Response } from "express";

interface ApiResponse<T = unknown> {
  status: "success" | "error";
  message: string;
  data: T | null;
}

export const sendSuccess = <T>(res: Response, statusCode: number, message: string, data: T): void => {
  const body: ApiResponse<T> = { status: "success", message, data };
  res.status(statusCode).json(body);
};

export const sendError = (res: Response, statusCode: number, message: string, data: unknown = null): void => {
  const body: ApiResponse = { status: "error", message, data };
  res.status(statusCode).json(body);
};
