import RecipePopularConfig from "@/app/models/popular-config";
import User from "@/app/models/user";
import { categoryUser } from "../../services";
import { PatchPopularCommentConfigDTO } from "./schema";
import { NEW_COMMENT_MULTIPLIER } from "../../constants";

export async function updateUserPopularConfigFromComment({
    config_id,
    id_author,
}: PatchPopularCommentConfigDTO) {
    const action = false
    const popular = await RecipePopularConfig.findById(config_id);
    if (!popular || !popular.categories) {
        return { error: "POPULAR_NOT_FOUND" as const };
    }

    const user = await User.findOne({ connection_id: id_author });
    if (!user) {
        return { error: "USER_NOT_FOUND" as const };
    }

    const updatedConfig = categoryUser(user.popular_config, action, NEW_COMMENT_MULTIPLIER, popular.categories);

    if (updatedConfig.length > 0) {
        await User.updateOne(
            { connection_id: id_author },
            { $set: { popular_config: updatedConfig } }
        );
    }

    return { success: true as const };
}
