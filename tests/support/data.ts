import { POST as createRecipe } from "@/app/api/recipe/route";
import User from "@/app/models/user";
import { call } from "./api";

export const OWNER = "owner-id";
export const OTHER = "other-id";

export async function addUser(connection_id: string, popular_config: unknown[] = []) {
    await User.create({
        connection_id,
        name: `Name of ${connection_id}`,
        email: `${connection_id}@test.dev`,
        provider: "credentials",
        popular_config,
    });
}

export function recipeData(recipe_id: string, connection_id = OWNER) {
    return {
        connection_id,
        recipe_id,
        name: `Recipe ${recipe_id}`,
        time: { hours: 1, minutes: 30 },
        media: [{ main: true, media_url: "folder/photo", media_id: "photo", media_type: "image" }],
        recipe_type: "Soup",
        description: "Short description",
        sorting: ["soup"],
        instruction: "Cut and boil",
        ingredients: [
            {
                ingredient_id: "1",
                name: "Carrot",
                units: { choice: "kg", amount: 2, list: ["kg"] },
            },
        ],
        favorite: false,
    };
}

export function feedData(categories = ["Soup"]) {
    return { likes: 0, saves: 0, comments: 0, views: 0, fully: 0.5, categories, creator: null };
}

// Creates a recipe that is also shown in the feed and returns its feed id
export async function publishRecipe(recipe_id: string, categories?: string[], owner = OWNER) {
    const { body } = await call(createRecipe, {
        body: { recipeData: recipeData(recipe_id, owner), recomData: feedData(categories) },
    });
    const { default: RecipePopularConfig } = await import("@/app/models/popular-config");
    const config = await RecipePopularConfig.findOne({ creator: body.data._id });

    return String(config._id);
}
