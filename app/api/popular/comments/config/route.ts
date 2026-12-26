import connectDB from "@/app/lib/mongoose";
import { NextResponse } from "next/server";
import { PatchPopularCommentConfigSchema } from "./schema";
import { updateUserPopularConfigFromComment } from "./services";










export async function PATCH(request: Request) {
    try {
        const body = await request.json();
        const parsed = PatchPopularCommentConfigSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json({ message: "Invalid request data" }, { status: 400 });
        }

        const { config_id, id_author } = parsed.data;

        await connectDB();

        const result = await updateUserPopularConfigFromComment({ config_id, id_author });

        if ("error" in result) {
            return NextResponse.json(
                { message: result.error === "POPULAR_NOT_FOUND" ? "Popular config not found" : "User not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
    }
}
