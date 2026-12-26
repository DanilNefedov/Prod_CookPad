import { z } from "zod";

export const PostPopularCommentsAllSchema = z.object({
    config_id: z.string().min(1),
    user_id: z.string().min(1),
    page: z.number().int().positive(),
    newComments: z.array(z.string()).optional().default([]),
}).strict();

export type PostPopularCommentsAllDTO = z.infer<typeof PostPopularCommentsAllSchema>;
