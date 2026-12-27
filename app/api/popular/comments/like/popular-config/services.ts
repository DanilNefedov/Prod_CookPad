import mongoose from "mongoose";
import RecipePopularConfig from "@/app/models/popular-config";
import User from "@/app/models/user";
import { categoryUser } from "../../../services";
import { PatchPopularLikeConfigDTO } from "./schema";
import { LIKED_COMMENT_MULTIPLIER } from "../../../constants";








type UpdatePopularResult =
    | { success: true }
    | { error: "POPULAR_NOT_FOUND" | "USER_NOT_FOUND" | "UPDATE_FAILED" };



export async function updatePopularConfigFromLike({
    id_author,
    config_id,
    liked,
    session,
}: PatchPopularLikeConfigDTO & {
    session: mongoose.ClientSession;
}): Promise<UpdatePopularResult> {
    const popularData = await RecipePopularConfig
        .findById(config_id)
        .select("categories")
        .session(session);

    if (!popularData) {
        return { error: "POPULAR_NOT_FOUND" };
    }

    const user = await User
        .findOne({ connection_id: id_author })
        .select("popular_config")
        .session(session);

    if (!user) {
        return { error: "USER_NOT_FOUND" };
    }

    const updatedConfig = categoryUser(
        user.popular_config,
        liked,
        LIKED_COMMENT_MULTIPLIER,
        popularData.categories
    );

    const updated = await User.updateOne(
        { connection_id: id_author },
        { $set: { popular_config: updatedConfig } },
        { session }
    );

    if (updated.modifiedCount === 0) {
        return { error: "UPDATE_FAILED" };
    }

    return { success: true };
}