import connectDB from "@/app/lib/mongoose";
import { NextResponse } from "next/server";
import _ from 'lodash';
import { PatchPopularSchema, PostPopularSchema } from "./schema";
import { buildPopularResponse, incrementPopularViews } from "./services";






export async function POST(request: Request) {
    try {
        const body = await request.json();
        const parsed = PostPopularSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json({ message: "Invalid data" }, { status: 400 });
        }

        const { connection_id, count, getAllIds } = parsed.data;

        await connectDB();

        const result = await buildPopularResponse({ connection_id, count, getAllIds });

        if ("error" in result && result.error === "USER_CONFIG_NOT_FOUND") {
            return NextResponse.json({ message: "User config not found" }, { status: 404 });
        }

        return NextResponse.json(result.data ?? null);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
    }
}



// if startSession() is placed in try session may be undefined 
// in finally if the error occurred before startTransaction(), 
// and then calling session.endSession() will throw an error.


// OUTside the try block startSession() will throw an error 
// (which is rare), it will not be handled inside catch

// The best option is to keep startSession() BEFORE try, 
// and startTransaction() already IN. 



export async function PATCH(request: Request) {
    try {
        const body = await request.json();
        const parsed = PatchPopularSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                { message: 'Invalid request data' },
                { status: 400 }
            );
        }

        const { config_id } = parsed.data;

        await connectDB();

        const updatedPopular = await incrementPopularViews({ config_id });

        if (!updatedPopular) {
            return NextResponse.json(
                { message: 'Ignored' },
                { status: 200 }
            );
        }

        return NextResponse.json({ message: 'Views updated' }, { status: 200 });
    } catch (error) {
        console.log(error)
        return NextResponse.json(
            { message: 'Internal Server Error' },
            { status: 500 }
        );
    }
}


// ---- params ---- //          user
//
//  country         str         --
//  like            bool        2
//  dislike         bool        0.25
//  view_all        1-100%      0.1-1.9
//  category        []          --
//  author_name     str         --
//  fullness_author 1-100%      --
//  viewed          bool        --
//  id              str         --
//  video_id        str         --
//  user_id         str         --
//  subscribe       bool        1.5
//  comment         --          1.2
//  save_recipe     --          1.6
//  open_recipe     --          1.1
//  report          --          0.1



