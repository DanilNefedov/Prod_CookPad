import { model, Schema } from "mongoose";
import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { getSessionUser } from "./auth";
import { withTransaction } from "./db";
import { notFound } from "./errors";
import { publicRoute, route } from "./route";

vi.mock("./auth", () => ({ getSessionUser: vi.fn(async () => ({ id: "user-id" })) }));

const NoteModel = model("Note", new Schema({ text: { type: String, unique: true } }));
const bodySchema = z.strictObject({ text: z.string().min(1) });

async function call(handler: ReturnType<typeof route>, body?: string, params = {}) {
    const request = new Request(
        "http://localhost/api?page=2",
        body ? { method: "POST", body } : {},
    );
    const response = await handler(request, { params: Promise.resolve(params) });
    const text = await response.text();

    return { status: response.status, body: text ? JSON.parse(text) : undefined };
}

afterEach(() => vi.restoreAllMocks());

describe("route", () => {
    it("gives the handler checked data and the user from the session", async () => {
        const handler = route({
            params: z.object({ id: z.string() }),
            query: z.object({ page: z.coerce.number() }),
            body: bodySchema,
            status: 201,
            run: async (input) => input,
        });

        expect(await call(handler, '{"text":"Hi"}', { id: "7" })).toEqual({
            status: 201,
            body: {
                params: { id: "7" },
                query: { page: 2 },
                body: { text: "Hi" },
                user: { id: "user-id" },
            },
        });
    });

    it("answers without a body when there is nothing to return", async () => {
        const handler = route({ run: async () => undefined });

        expect(await call(handler)).toEqual({ status: 204, body: undefined });
    });

    it("lets a guest only into a public route", async () => {
        vi.mocked(getSessionUser).mockResolvedValueOnce(null);
        const run = vi.fn(async () => "ok");

        expect(await call(route({ run }))).toMatchObject({
            status: 401,
            body: { code: "UNAUTHORIZED" },
        });
        expect(run).not.toHaveBeenCalled();
        expect(await call(publicRoute({ run }))).toEqual({ status: 200, body: "ok" });
    });

    it("names the wrong field and does not run the handler", async () => {
        const run = vi.fn(async () => "ok");
        const handler = route({ body: bodySchema, run });

        const wrong = await call(handler, '{"text":""}');
        expect(wrong).toMatchObject({ status: 400, body: { code: "INVALID_INPUT" } });
        expect(wrong.body.fields.text).toHaveLength(1);
        expect((await call(handler, "not json")).status).toBe(400);
        expect(run).not.toHaveBeenCalled();
    });

    it("keeps known errors and hides the details of unknown ones", async () => {
        const log = vi.spyOn(console, "error").mockImplementation(() => {});

        const known = route({ run: () => Promise.reject(notFound("Recipe")) });
        expect(await call(known)).toEqual({
            status: 404,
            body: { code: "NOT_FOUND", message: "Recipe not found" },
        });

        const unknown = await call(route({ run: () => Promise.reject(new Error("secret")) }));
        expect(unknown.status).toBe(500);
        expect(JSON.stringify(unknown.body)).not.toContain("secret");
        expect(log).toHaveBeenCalledOnce();
    });

    it("answers 409 when a unique value is taken", async () => {
        const handler = route({ run: () => NoteModel.create({ text: "same" }) });

        expect((await call(handler)).status).toBe(200);
        expect(await call(handler)).toMatchObject({ status: 409, body: { code: "CONFLICT" } });
    });
});

describe("withTransaction", () => {
    it("saves nothing when a later step fails", async () => {
        const work = withTransaction(async (session) => {
            await NoteModel.create([{ text: "first" }], { session });
            throw new Error("second step failed");
        });

        await expect(work).rejects.toThrow("second step failed");
        expect(await NoteModel.countDocuments()).toBe(0);
    });
});
