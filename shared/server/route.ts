import "server-only";
import { z } from "zod";
import { getSessionUser, type SessionUser } from "@/shared/server/auth";
import { connectDb } from "@/shared/server/db";
import { AppError, errorResponse } from "@/shared/server/errors";

type Schema = z.ZodType | undefined;
type Output<S extends Schema> = S extends z.ZodType ? z.output<S> : undefined;

type Input<P extends Schema, Q extends Schema, B extends Schema> = {
    params: Output<P>;
    query: Output<Q>;
    body: Output<B>;
};

type Options<P extends Schema, Q extends Schema, B extends Schema, Extra> = {
    params?: P;
    query?: Q;
    body?: B;
    status?: 200 | 201;
    run: (input: Input<P, Q, B> & Extra) => Promise<unknown>;
};

type Context = { params: Promise<Record<string, string | string[] | undefined>> };

/** Route for signed-in users. `run` always gets the user from the session. */
export function route<
    P extends Schema = undefined,
    Q extends Schema = undefined,
    B extends Schema = undefined,
>(options: Options<P, Q, B, { user: SessionUser }>) {
    return createHandler(options, async () => {
        const user = await getSessionUser();
        if (!user) throw new AppError("UNAUTHORIZED", "Sign in first");
        return { user };
    });
}

/** Route that works without signing in. Use only for registration and health checks. */
export function publicRoute<
    P extends Schema = undefined,
    Q extends Schema = undefined,
    B extends Schema = undefined,
>(options: Options<P, Q, B, unknown>) {
    return createHandler(options, async () => ({}));
}

function createHandler<P extends Schema, Q extends Schema, B extends Schema, Extra>(
    options: Options<P, Q, B, Extra>,
    getExtra: () => Promise<Extra>,
) {
    return async (request: Request, context: Context): Promise<Response> => {
        try {
            const extra = await getExtra();
            const input = {
                params: parse(options.params, await context.params),
                query: parse(options.query, Object.fromEntries(new URL(request.url).searchParams)),
                body: parse(options.body, options.body && (await readJson(request))),
            };

            await connectDb();
            const result = await options.run({ ...input, ...extra });

            if (result === undefined) return new Response(null, { status: 204 });
            return Response.json(result, { status: options.status ?? 200 });
        } catch (error) {
            return errorResponse(error);
        }
    };
}

function parse<S extends Schema>(schema: S | undefined, value: unknown): Output<S> {
    if (!schema) return undefined as Output<S>;

    const result = schema.safeParse(value);
    if (result.success) return result.data as Output<S>;

    const { fieldErrors } = z.flattenError(result.error);
    throw new AppError("INVALID_INPUT", "Check the data you entered", fieldErrors);
}

async function readJson(request: Request): Promise<unknown> {
    try {
        return await request.json();
    } catch {
        throw new AppError("INVALID_INPUT", "Request body is not valid JSON");
    }
}
