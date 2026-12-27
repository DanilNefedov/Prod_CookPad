import mongoose from "mongoose";
import CommentPopular from "@/app/models/comments-popular";
import LikesComments from "@/app/models/likes-comments";
import RecipePopularConfig from "@/app/models/popular-config";
import { ErrorCode, ErrorResponse } from "@/app/types";
import { PutPopularCommentLikeDTO } from "./schema";

export async function togglePopularCommentLike({
    id_comment,
    id_author,
    liked,
    config_id,
    session,
}: PutPopularCommentLikeDTO & { session: mongoose.ClientSession }): Promise<
    | { liked: boolean }
    | { error: ErrorResponse; status: number }
> {
    const popVideo = await RecipePopularConfig.findById(config_id)
        .select("_id is_deleted")
        .setOptions({ withDeleted: true });

    if (!popVideo) {
        return {
            error: {
                code: ErrorCode.NOT_FOUND,
                message: "Popular content not found or was deleted",
            },
            status: 404,
        };
    }

    if (popVideo.is_deleted) {
        return {
            error: {
                code: ErrorCode.DELETED,
                message: "Recipe was deleted",
            },
            status: 410,
        };
    }

    const like_doc = await LikesComments.findOne({ id_comment, id_author }).session(session);

    if (!like_doc) {
        const newLike = await new LikesComments({ id_comment, id_author, config_id }).save({ session });

        if (!newLike) {
            return {
                error: {
                    code: ErrorCode.SERVER_ERROR,
                    message: "Failed to create like document",
                },
                status: 500,
            };
        }
    } else if (liked && !like_doc.is_deleted) {
        like_doc.is_deleted = true;
        like_doc.deletedAt = new Date();
        const saved = await like_doc.save({ session });

        if (!saved) {
            return {
                error: {
                    code: ErrorCode.SERVER_ERROR,
                    message: "Failed to soft delete like document",
                },
                status: 500,
            };
        }
    } else if (!liked && like_doc.is_deleted) {
        like_doc.is_deleted = false;
        like_doc.deletedAt = undefined;
        const saved = await like_doc.save({ session });

        if (!saved) {
            return {
                error: {
                    code: ErrorCode.SERVER_ERROR,
                    message: "Failed to restore like document",
                },
                status: 500,
            };
        }
    }

    const update = { $inc: { likes_count: liked ? -1 : 1 } };

    const commentUpdate = await CommentPopular.updateOne({ id_comment }, update).session(session);

    if (commentUpdate.modifiedCount === 0) {
        return {
            error: {
                code: ErrorCode.SERVER_ERROR,
                message: "Failed to update comment like count",
            },
            status: 500,
        };
    }

    return { liked: !liked };
}
