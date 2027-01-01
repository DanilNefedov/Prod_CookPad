import { z } from "zod";

export const idSchema = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");

export type Page<Item> = {
    items: Item[];
    nextCursor: string | null;
};
