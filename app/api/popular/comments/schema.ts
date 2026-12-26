import { z } from "zod";

export const PostPopularCommentSchema = z.object({
    config_id: z.string().min(1),
    id_author: z.string().min(1),
})
.strict();

export type PostPopularCommentDTO = z.infer<typeof PostPopularCommentSchema>;
