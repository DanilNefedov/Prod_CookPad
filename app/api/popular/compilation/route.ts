import connectDB from "@/app/lib/mongoose";
import { NextResponse } from "next/server";
import { PostPopularCompilationSchema } from "./schema";
import { buildPopularCompilation } from "./services";





export async function POST(request: Request) {
    try {
        const body = await request.json();
        const parsed = PostPopularCompilationSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json({ message: 'Invalid request data' }, { status: 400 });
        }

        const { connection_id, fullSorted } = parsed.data;

        await connectDB();

        const finalData = await buildPopularCompilation({ connection_id, fullSorted });

        return NextResponse.json(finalData);

    } catch (error) {
        console.error(error);
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}

