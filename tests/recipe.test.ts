import { describe, expect, it, vi } from "vitest";
import { DELETE as deleteRecipe, GET as getRecipe } from "@/app/api/cook/route";
import { PUT as like } from "@/app/api/popular/like/route";
import { POST as createRecipe, GET as getRecipes } from "@/app/api/recipe/route";
import CookHistory from "@/app/models/cook-history";
import LikesPopular from "@/app/models/likes-popular";
import RecipePopularConfig from "@/app/models/popular-config";
import Recipe from "@/app/models/recipe";
import SavesPopular from "@/app/models/saves-popular";
import { call } from "./support/api";
import { OTHER, OWNER, publishRecipe, recipeData } from "./support/data";

const byId = (recipe_id: string, connection_id = OWNER) => ({
    query: { connection_id, recipe_id },
});

describe("creating a recipe", () => {
    it("saves the whole recipe and returns it", async () => {
        const created = await call(createRecipe, {
            body: { recipeData: recipeData("a"), recomData: null },
        });
        expect(created.status).toBe(201);

        // The answer has no owner id
        const { connection_id, ...expected } = recipeData("a");
        expect(connection_id).toBe(OWNER);

        const { body } = await call(getRecipe, byId("a"));
        expect(body.dataCook).toMatchObject(expected);
        expect(await RecipePopularConfig.countDocuments()).toBe(0);
    });

    it("puts the recipe in the feed when asked", async () => {
        const feedId = await publishRecipe("a");

        const recipe = await Recipe.findOne({ recipe_id: "a" });
        expect(String(recipe.recipe_popular_config)).toBe(feedId);
    });

    it("refuses a request without a recipe", async () => {
        const { status } = await call(createRecipe, { body: { recomData: null } });

        expect(status).toBe(400);
        expect(await Recipe.countDocuments()).toBe(0);
    });

    it("shows a user only their own recipes, 12 on a page", async () => {
        await Recipe.create(Array.from({ length: 13 }, (_, i) => recipeData(`mine-${i}`)));
        await Recipe.create(recipeData("foreign", OTHER));

        const first = await call(getRecipes, { query: { connection_id: OWNER, page: "1" } });
        const second = await call(getRecipes, { query: { connection_id: OWNER, page: "2" } });

        expect(first.body.recipes).toHaveLength(12);
        expect(first.body.page).toBe(2);
        expect(second.body.recipes).toHaveLength(1);
        expect(second.body.page).toBeNull();
    });

    it.todo("saves nothing when the feed part is wrong");
    it.todo("takes the owner from the session, not from the request");
});

describe("deleting a recipe", () => {
    it("removes it from the book, the feed and the history", async () => {
        const feedId = await publishRecipe("a");
        await publishRecipe("b");
        await call(like, { body: { config_id: feedId, liked: false, user_id: OTHER } });
        await CookHistory.create({
            connection_id: OWNER,
            history_links: [
                { recipe_id: "a", recipe_name: "A" },
                { recipe_id: "b", recipe_name: "B" },
            ],
        });

        expect((await call(deleteRecipe, byId("a"))).status).toBe(200);

        expect((await call(getRecipe, byId("a"))).status).toBe(404);
        expect((await call(getRecipe, byId("b"))).status).toBe(200);
        expect(await RecipePopularConfig.findById(feedId)).toBeNull();
        expect(await LikesPopular.find({ config_id: feedId })).toHaveLength(0);

        const history = await CookHistory.findOne({ connection_id: OWNER });
        expect(history.history_links.map((link: { recipe_id: string }) => link.recipe_id)).toEqual([
            "b",
        ]);
    });

    it("changes nothing when one of the steps fails", async () => {
        const feedId = await publishRecipe("a");
        vi.spyOn(console, "error").mockImplementation(() => {});
        vi.spyOn(SavesPopular, "updateMany").mockImplementationOnce(() => {
            throw new Error("Database is down");
        });

        expect((await call(deleteRecipe, byId("a"))).status).toBe(500);

        expect((await call(getRecipe, byId("a"))).status).toBe(200);
        expect(await RecipePopularConfig.findById(feedId)).not.toBeNull();
        vi.restoreAllMocks();
    });

    it.todo("lets only the owner delete a recipe");
});
