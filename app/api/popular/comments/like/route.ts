import connectDB from "@/app/lib/mongoose";
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { ErrorCode, ErrorResponse } from "@/app/types";
import { PutPopularCommentLikeSchema } from "./schema";
import { togglePopularCommentLike } from "./services";




export async function PUT(request: Request) {
    const session = await mongoose.startSession();
    try {
        await connectDB();
        session.startTransaction();

        const body = await request.json();
        const parsed = PutPopularCommentLikeSchema.safeParse(body);

        if (!parsed.success) {
            await session.abortTransaction();
            const error: ErrorResponse = {
                code: ErrorCode.INVALID_INPUT,
                message: 'Invalid request data'
            };
            return NextResponse.json(error, { status: 400 });
        }

        const { id_comment, id_author, liked, config_id } = parsed.data;

        const result = await togglePopularCommentLike({
            id_comment,
            id_author,
            liked,
            config_id,
            session,
        });

        if ("error" in result) {
            await session.abortTransaction();
            return NextResponse.json(result.error, { status: result.status });
        }
        
        await session.commitTransaction();
        return NextResponse.json({ message: 'Success', data: { 
            id_comment, 
            id_author, 
            config_id, 
            liked: result.liked 
        }  });

    } catch (err) {
        console.error(err);
        await session.abortTransaction();
        const errorRes: ErrorResponse = {
            code: ErrorCode.SERVER_ERROR,
            message: 'Internal Server Error'
        };
        return NextResponse.json(errorRes, { status: 500 });
    } finally {
        session.endSession();
    }
}



