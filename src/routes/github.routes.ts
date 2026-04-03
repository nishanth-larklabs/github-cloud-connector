import { Router } from "express";
import { getUserRepositories, getRepositoryIssues, createIssue } from "../controllers/github.controller";
import { validate } from "../middlewares/validation.middleware";
import { CreateIssueSchema } from "../schemas/github.schema";

const router = Router();

// GET /api/github/users/:username/repos -> Fetch repositories for a specific user
router.get("/users/:username/repos", getUserRepositories);

// GET /api/github/repos/:owner/:repo/issues -> Fetch issues from a specific repository
router.get("/repos/:owner/:repo/issues", getRepositoryIssues);

// POST /api/github/repos/:owner/:repo/issues -> Create an issue in a repository
router.post(
  "/repos/:owner/:repo/issues",
  validate(CreateIssueSchema),
  createIssue
);

export default router;
