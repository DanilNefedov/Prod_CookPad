import { z } from "zod";

export const PatchPopularCommentConfigSchema = z.object({
    config_id: z.string().min(1),
    id_author: z.string().min(1),
}).strict();

export type PatchPopularCommentConfigDTO = z.infer<typeof PatchPopularCommentConfigSchema>;
