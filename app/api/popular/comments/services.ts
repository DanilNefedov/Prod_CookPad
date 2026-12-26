import mongoose from "mongoose";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import updateLocale from "dayjs/plugin/updateLocale";
import CommentPopular from "@/app/models/comments-popular";
import RecipePopularConfig from "@/app/models/popular-config";
import { ErrorCode, ErrorResponse } from "@/app/types";
import { PostPopularCommentDTO } from "./schema";



type FormatCommentOptions = {
    liked?: boolean;
};


dayjs.extend(relativeTime);
dayjs.extend(updateLocale);
dayjs.updateLocale("en", {
    relativeTime: {
        future: "in %s",
        past: "%s",
        s: "1 s.",
        m: "1 m.",
        mm: "%d m.",
        h: "1 h.",
        hh: "%d h.",
        d: "1 d.",
        dd: "%d d.",
        M: "1 mo.",
        MM: "%d mo.",
        y: "1 y.",
        yy: "%d y.",
    },
});

export async function createPopularComment({
    data,
    session,
}: {
    data: PostPopularCommentDTO;
    session: mongoose.ClientSession;
}): Promise<
    | { comment: any }
    | { error: ErrorResponse; status: number }
> {
    const popVideo = await RecipePopularConfig
        .findById(data.config_id)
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

    const comment = await new CommentPopular({ ...data, likes_count: 0, reply_count: 0 }).save({ session });

    await RecipePopularConfig.findByIdAndUpdate(
        data.config_id,
        { $inc: { comments: 1 } },
        { session }
    );

    return { comment };
}








export function formatPopularComment(
    comment: any,
    options?: FormatCommentOptions
) {
    return {
        id_comment: comment.id_comment,
        id_author: comment.id_author,
        author_avatar: comment.author_avatar,
        author_name: comment.author_name,
        config_id: comment.config_id,
        text: comment.text,
        liked: options?.liked ?? false,
        reply_count: comment.reply_count,
        likes_count: comment.likes_count,
        createdAt: dayjs(comment.createdAt).fromNow(),
    };
}