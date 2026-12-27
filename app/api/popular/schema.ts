import { z } from "zod";

export const PostPopularSchema = z.object({
    connection_id: z.string().min(1),
    count: z.number().int().positive(),
    getAllIds: z.array(z.string()).nullable().optional(),
}).strict();

export type PostPopularDTO = z.infer<typeof PostPopularSchema>;



export const PatchPopularSchema = z.object({
    config_id: z.string().min(1),
}).strict();

export type PatchPopularDTO = z.infer<typeof PatchPopularSchema>;
