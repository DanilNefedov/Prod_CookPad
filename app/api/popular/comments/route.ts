import connectDB from "@/app/lib/mongoose";
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { ErrorCode, ErrorResponse } from "@/app/types";
import { PostPopularCommentSchema } from "./schema";
import { createPopularComment, formatPopularComment } from "./services";





export async function POST(request: Request) {
    const session = await mongoose.startSession();

    try {
        await connectDB();
        session.startTransaction();

        const body = await request.json();
        const parsed = PostPopularCommentSchema.safeParse(body);

        if (!parsed.success) {
            await session.abortTransaction();
            const error: ErrorResponse = {
                code: ErrorCode.INVALID_INPUT,
                message: 'Invalid request data'
            };
            return NextResponse.json(error, { status: 400 });
        }
        
        const result = await createPopularComment({
            data: parsed.data,
            session,
        });

        if ("error" in result) {
            await session.abortTransaction();
            return NextResponse.json(result.error, { status: result.status });
        }

        await session.commitTransaction();

        const responseData = formatPopularComment(result.comment);

        return NextResponse.json({ responseData, config_id: parsed.data.config_id });
    } catch (error) {
        await session.abortTransaction();
        console.error(error);
        const errorRes: ErrorResponse = {
            code: ErrorCode.SERVER_ERROR,
            message: 'Internal Server Error'
        };
        return NextResponse.json(errorRes, { status: 500 });
    } finally {
        session.endSession();
    }
}

