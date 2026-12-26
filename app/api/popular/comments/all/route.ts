import connectDB from "@/app/lib/mongoose";
import { NextResponse } from "next/server";
import { ErrorCode, ErrorResponse } from "@/app/types";
import { PostPopularCommentsAllSchema } from "./schema";
import { fetchPopularCommentsAll } from "./services";







export async function POST(request: Request) {
    try {
        const body = await request.json();
        const parsed = PostPopularCommentsAllSchema.safeParse(body);

        if (!parsed.success) {
            const error: ErrorResponse = {
                code: ErrorCode.INVALID_INPUT,
                message: "Invalid request data",
            };
            return NextResponse.json(error, { status: 400 });
        }

        await connectDB();

        const result = await fetchPopularCommentsAll(parsed.data);

        if ("error" in result) {
            return NextResponse.json(result.error, { status: result.status });
        }

        return NextResponse.json(result);
    } catch (error) {
        console.error(error);
        const errorRes: ErrorResponse = {
            code: ErrorCode.SERVER_ERROR,
            message: "Internal Server Error",
        };
        return NextResponse.json(errorRes, { status: 500 });
    }
}
