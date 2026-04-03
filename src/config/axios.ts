import axios from "axios";
import { env } from "./env";

export const githubApi = axios.create({
  baseURL: env.GITHUB_BASE_URL,
  headers: {
    Accept: "application/vnd.github.v3+json",
    Authorization: `Bearer ${env.GITHUB_PAT}`,
  },
});
