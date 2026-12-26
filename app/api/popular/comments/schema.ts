import { z } from "zod";

export const PostPopularCommentSchema = z.object({
    config_id: z.string().min(1),
    id_author: z.string().min(1),
    id_comment: z.string().min(1),
    author_name: z.string().min(1),
    // Users registered by email may have no avatar
    author_avatar: z.string().nullish().transform((value) => value ?? ""),
    text: z.string().trim().min(1),
});

export type PostPopularCommentDTO = z.infer<typeof PostPopularCommentSchema>;
