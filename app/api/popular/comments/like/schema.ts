import { z } from "zod";

export const PutPopularCommentLikeSchema = z.object({
    id_comment: z.string().min(1),
    id_author: z.string().min(1),
    liked: z.boolean(),
    config_id: z.string().min(1),
}).strict();

export type PutPopularCommentLikeDTO = z.infer<typeof PutPopularCommentLikeSchema>;
