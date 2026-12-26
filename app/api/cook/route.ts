import connectDB, { startDbSession } from "@/app/lib/mongoose"
import Recipe from "@/app/models/recipe"
import { NextResponse } from "next/server"
import { deleteCloudinaryFolder, deleteCommentsPopular, deleteHistory, deleteLikesComments, 
  deleteLikesPopular, deleteLikesReply, deleteRecipeAndPopular, 
  deleteReplyComments, deleteSavePopular } from "./services";
import { DeleteRecipeQuerySchema, GetRecipeQuerySchema } from "./schema";



export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawQuery = {
      connection_id: searchParams.get("connection_id"),
      recipe_id: searchParams.get("recipe_id"),
    };

    const parsed = GetRecipeQuerySchema.safeParse(rawQuery);

     if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid request data" },
        { status: 400 }
      );
    }

    const { connection_id, recipe_id } = parsed.data;

    await connectDB();

    const dataCook = await Recipe.findOne({ recipe_id, connection_id })
      .select('recipe_id name time media recipe_type description favorite sorting instruction ingredients -_id')
      .lean();

    if (!dataCook) {
      return NextResponse.json(
        { message: "Recipe not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ dataCook });// isInHistory
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "An internal error occurred" },
      { status: 500 }
    );
  }
}




export async function DELETE(request: Request) {
  const session = await startDbSession();

  try {
    session.startTransaction();

    const { searchParams } = new URL(request.url);

    const rawQuery = {
      connection_id: searchParams.get("connection_id"),
      recipe_id: searchParams.get("recipe_id"),
    };

    const parsed = DeleteRecipeQuerySchema.safeParse(rawQuery);

    if (!parsed.success) {
      if (session.inTransaction()) await session.abortTransaction();
      session.endSession();

      return NextResponse.json(
        {message: "Invalid request data"},
        { status: 400 }
      );
    }

    const { connection_id, recipe_id } = parsed.data;

    //for the future, there is the possibility to determine return values 
    await deleteHistory({connection_id, recipe_id}, session)
    // await deleteRecipeAndPopular({recipe_id}, session)
    const resPopular = await deleteRecipeAndPopular({recipe_id}, session)

    // For all other collections, you need to add a worker. Most likely BullMQ. 
    
    if(resPopular.recipe_popular_config && resPopular.recipe_popular_config !== ''){
      await deleteLikesPopular({config_id: resPopular.recipe_popular_config}, session)
      await deleteCommentsPopular({config_id: resPopular.recipe_popular_config}, session)
      await deleteLikesComments({config_id: resPopular.recipe_popular_config}, session)
      await deleteLikesReply({config_id: resPopular.recipe_popular_config}, session)
      await deleteSavePopular({config_id: resPopular.recipe_popular_config}, session)
      await deleteReplyComments({config_id: resPopular.recipe_popular_config}, session)
    }

    await session.commitTransaction();
    session.endSession();


    deleteCloudinaryFolder(connection_id, recipe_id)
      .catch(err => console.error('Cloudinary delete failed', err));

    return NextResponse.json({connection_id, recipe_id, config_id: ''});

  } catch (error) {
    if (session.inTransaction()) await session.abortTransaction();
    session.endSession();

    console.error(error);
    return NextResponse.json(
      { error: "An internal error occurred" },
      { status: 500 }
    );
  }
}




