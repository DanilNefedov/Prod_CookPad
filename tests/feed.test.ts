import { beforeEach, describe, expect, it } from "vitest";
import { POST as addComment } from "@/app/api/popular/comments/route";
import { POST as getCards } from "@/app/api/popular/compilation/route";
import { PUT as like } from "@/app/api/popular/like/route";
import { POST as getFeed } from "@/app/api/popular/route";
import { PUT as save } from "@/app/api/popular/save/route";
import RecipePopularConfig from "@/app/models/popular-config";
import { call } from "./support/api";
import { addUser, OTHER, OWNER, publishRecipe } from "./support/data";

type FeedItem = { _id: string };

async function readFeed(getAllIds: string[] | null = null): Promise<FeedItem[] | null> {
    const { body } = await call(getFeed, { body: { connection_id: OTHER, count: 10, getAllIds } });
    return body;
}

async function readCards() {
    const fullSorted = await readFeed();
    const { body } = await call(getCards, { body: { connection_id: OTHER, fullSorted } });
    return body;
}

const comment = (config_id: string, text: string) => ({
    config_id,
    id_author: OTHER,
    id_comment: "comment-id",
    author_name: "Other",
    author_avatar: null,
    text,
});

beforeEach(async () => {
    await addUser(OWNER);
    await addUser(OTHER);
});

describe("feed", () => {
    it("shows published recipes with their author", async () => {
        const feedId = await publishRecipe("a");

        expect(await readCards()).toMatchObject([
            {
                config_id: feedId,
                id_recipe: "a",
                recipe_name: "Recipe a",
                author_info: { id_author: OWNER },
                liked: false,
                saved: false,
            },
        ]);
    });

    it("does not repeat recipes that were already shown", async () => {
        const first = await publishRecipe("a");
        const second = await publishRecipe("b");

        expect((await readFeed([first]))?.map(({ _id }) => _id)).toEqual([second]);
        expect(await readFeed([first, second])).toBeNull();
    });

    it("puts the user's favourite categories first", async () => {
        await addUser("fan", [
            { category: "Cake", history_length_average: 1, multiplier: [2] },
            { category: "Soup", history_length_average: 1, multiplier: [0.25] },
        ]);
        await publishRecipe("soup", ["Soup"]);
        const cake = await publishRecipe("cake", ["Cake"]);

        const { body } = await call(getFeed, { body: { connection_id: "fan", count: 10 } });
        expect(body[0]._id).toBe(cake);
        expect(body).toHaveLength(2);
    });

    it("counts a like and a save and takes them back", async () => {
        const config_id = await publishRecipe("a");

        await call(like, { body: { config_id, user_id: OTHER, liked: false } });
        await call(save, { body: { config_id, user_id: OTHER, saved: false } });
        expect(await readCards()).toMatchObject([{ liked: true, likes: 1, saved: true, saves: 1 }]);

        await call(like, { body: { config_id, user_id: OTHER, liked: true } });
        await call(save, { body: { config_id, user_id: OTHER, saved: true } });
        expect(await readCards()).toMatchObject([
            { liked: false, likes: 0, saved: false, saves: 0 },
        ]);
    });

    it("saves a comment and counts it", async () => {
        const config_id = await publishRecipe("a");

        const { status, body } = await call(addComment, { body: comment(config_id, " Tasty ") });
        expect(status).toBe(200);
        expect(body.responseData).toMatchObject({ text: "Tasty", author_avatar: "" });
        expect(await readCards()).toMatchObject([{ comments: 1 }]);
    });

    it("refuses an empty comment", async () => {
        const config_id = await publishRecipe("a");

        expect((await call(addComment, { body: comment(config_id, "  ") })).status).toBe(400);
        expect(await readCards()).toMatchObject([{ comments: 0 }]);
    });

    it("refuses a like for a deleted recipe", async () => {
        const config_id = await publishRecipe("a");
        await RecipePopularConfig.updateOne({ _id: config_id }, { is_deleted: true });

        const answer = await call(like, { body: { config_id, user_id: OTHER, liked: false } });
        expect(answer.status).toBe(410);
        expect(await readFeed()).toBeNull();
    });

    it.todo("counts one like per user when the request is repeated");
});
