import { z } from "zod";

export const CreateIssueSchema = z.object({
  body: z.object({
    title: z.string().min(1, "Title is required").max(256, "Title is too long"),
    body: z.string().optional(),
    labels: z.array(z.string()).optional(),
  }),
});

export type CreateIssuePayload = z.infer<typeof CreateIssueSchema>["body"];
