import { Request, Response, NextFunction } from "express";
import { githubService } from "../services/github.service";
import { CreateIssuePayload } from "../schemas/github.schema";
import { sendSuccess } from "../utils/api-response";

export const getUserRepositories = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const username = req.params.username as string;
    const repos = await githubService.getUserRepositories(username);
    sendSuccess(res, 200, "Repositories fetched successfully", repos);
  } catch (error) {
    next(error);
  }
};

export const getRepositoryIssues = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const owner = req.params.owner as string;
    const repo = req.params.repo as string;
    const issues = await githubService.getRepositoryIssues(owner, repo);
    sendSuccess(res, 200, "Issues fetched successfully", issues);
  } catch (error) {
    next(error);
  }
};

export const createIssue = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const owner = req.params.owner as string;
    const repo = req.params.repo as string;
    const payload: CreateIssuePayload = req.body;

    const issue = await githubService.createIssue(owner, repo, payload);
    sendSuccess(res, 201, "Issue created successfully", issue);
  } catch (error) {
    next(error);
  }
};
