import { z } from "zod";

// Not strict: the feed sends whole config documents, extra fields are dropped
export const CompilationItemSchema = z.object({
    _id: z.string().min(1),
    creator: z.string().min(1),
    likes: z.number(),
    views: z.number(),
    saves: z.number(),
    comments: z.number(),
});

export const PostPopularCompilationSchema = z.object({
    connection_id: z.string().min(1),
    fullSorted: z.array(CompilationItemSchema),
}).strict();

export type PostPopularCompilationDTO = z.infer<typeof PostPopularCompilationSchema>;
