import { z } from "zod";

export const PatchPopularLikeConfigSchema = z.object({
    id_author: z.string().min(1),
    config_id: z.string().min(1),
    liked: z.boolean(),
}).strict();

export type PatchPopularLikeConfigDTO = z.infer<typeof PatchPopularLikeConfigSchema>;
