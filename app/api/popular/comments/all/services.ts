import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import updateLocale from "dayjs/plugin/updateLocale";
import CommentPopular from "@/app/models/comments-popular";
import LikesComments from "@/app/models/likes-comments";
import RecipePopularConfig from "@/app/models/popular-config";
import { ErrorCode, ErrorResponse } from "@/app/types";
import { PostPopularCommentsAllDTO } from "./schema";
import { formatPopularComment } from "../services";
import { CommentsFetchRes } from "@/app/(main)/popular/types";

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

export async function fetchPopularCommentsAll({
    config_id,
    user_id,
    page,
    newComments,
}: PostPopularCommentsAllDTO): 
    Promise<CommentsFetchRes 
    | { error: ErrorResponse; status: number }> 
{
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

    const pageSize = 5;
    const skip = (page - 1) * pageSize;

    const comments = await CommentPopular.find({
        config_id,
        id_comment: { $nin: newComments },
    })
        .sort({ createdAt: 1 })
        .skip(skip)
        .limit(pageSize)
        .lean();

    if (!Array.isArray(comments)) {
        return {
            error: {
                code: ErrorCode.SERVER_ERROR,
                message: "Failed to fetch comments",
            },
            status: 500,
        };
    }

    const commentIds = comments.map((el) => el.id_comment);

    const likes = await LikesComments.find({
        id_comment: { $in: commentIds },
        id_author: user_id,
        is_deleted: false,
    }).lean();

    if (!Array.isArray(likes)) {
        return {
            error: {
                code: ErrorCode.SERVER_ERROR,
                message: "Failed to fetch likes",
            },
            status: 500,
        };
    }

    const likedSet = new Set(likes.map((like) => like.id_comment));

    const totalCommentsCount = await CommentPopular.countDocuments({ config_id });

    if (typeof totalCommentsCount !== "number") {
        return {
            error: {
                code: ErrorCode.SERVER_ERROR,
                message: "Failed to count comments",
            },
            status: 500,
        };
    }

    const formattedComments = comments.map((el) =>
        formatPopularComment(el, {
            liked: likedSet.has(el.id_comment),
        })
    );

    return {
        formattedComments,
        page,
        totalCommentsCount,
        config_id,
    };
}
