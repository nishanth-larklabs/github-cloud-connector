import { githubApi } from "../config/axios";
import { CreateIssuePayload } from "../schemas/github.schema";
import { GitHubRepository, GitHubIssue } from "../types/github.types";

export class GitHubService {
  async getUserRepositories(username: string): Promise<GitHubRepository[]> {
    const response = await githubApi.get<GitHubRepository[]>(`/users/${username}/repos`);
    return response.data;
  }

  async getRepositoryIssues(owner: string, repo: string): Promise<GitHubIssue[]> {
    const response = await githubApi.get<GitHubIssue[]>(`/repos/${owner}/${repo}/issues`);
    return response.data;
  }

  async createIssue(owner: string, repo: string, payload: CreateIssuePayload): Promise<GitHubIssue> {
    const response = await githubApi.post<GitHubIssue>(`/repos/${owner}/${repo}/issues`, payload);
    return response.data;
  }
}

export const githubService = new GitHubService();
