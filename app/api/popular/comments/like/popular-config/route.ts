import { startDbSession } from "@/app/lib/mongoose";
import { NextResponse } from "next/server";
import { PatchPopularLikeConfigSchema } from "./schema";
import { updatePopularConfigFromLike } from "./services";



const errorMap: Record<string, { message: string; status: number }> = {
    POPULAR_NOT_FOUND: {
        message: "Popular content not found",
        status: 404,
    },
    USER_NOT_FOUND: {
        message: "User not found",
        status: 404,
    },
    UPDATE_FAILED: {
        message: "Failed to update user configuration",
        status: 500,
    },
};

export async function PATCH(req: Request) {
    const session = await startDbSession();
    session.startTransaction();

    try {
        const body = await req.json();

        const parsed = PatchPopularLikeConfigSchema.safeParse(body);
        if (!parsed.success) {
            await session.abortTransaction();

            return NextResponse.json(
                { message: "Invalid request data" },
                { status: 400 }
            );
        }

        const result = await updatePopularConfigFromLike({
            ...parsed.data,
            session,
        });

        if ("error" in result) {
            await session.abortTransaction();

            const err = errorMap[result.error] ?? {
                message: "Unexpected error",
                status: 500,
            };

            return NextResponse.json(
                { message: err.message },
                { status: err.status }
            );
        }

        await session.commitTransaction();

        return NextResponse.json(
            { message: "User preferences updated successfully" },
            { status: 200 }
        );
    } catch (error) {
        console.error(error);
        if (session.inTransaction()) await session.abortTransaction();

        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );
    } finally {
        session.endSession();
    }
}