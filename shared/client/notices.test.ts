import { configureStore } from "@reduxjs/toolkit";
import { createApi } from "@reduxjs/toolkit/query";
import { closeSnackbar, enqueueSnackbar } from "notistack";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createNoticesMiddleware } from "./notices";

vi.mock("notistack", () => ({ enqueueSnackbar: vi.fn(), closeSnackbar: vi.fn() }));

type Answer = { data: string } | { error: { status: number; data?: unknown } };

const api = createApi({
    baseQuery: async (answer: Answer) => answer,
    endpoints: (build) => ({
        addItem: build.mutation<string, Answer>({ query: (answer) => answer }),
        tickItem: build.mutation<string, Answer>({ query: (answer) => answer }),
        getItem: build.query<string, Answer>({ query: (answer) => answer }),
    }),
});

const notices = {
    addItem: { pending: "Adding", success: "Added", error: "Not added" },
    tickItem: { error: "Change not saved" },
    getItem: { error: "Must not be shown" },
};

const makeStore = () =>
    configureStore({
        reducer: { [api.reducerPath]: api.reducer },
        middleware: (getDefault) =>
            getDefault().concat(api.middleware, createNoticesMiddleware(notices)),
    });

const { addItem, tickItem, getItem } = api.endpoints;
const failed = (data?: unknown) => ({ error: { status: 404, data } });
const shown = () => vi.mocked(enqueueSnackbar).mock.calls.map(([text]) => text);

beforeEach(() => vi.clearAllMocks());

describe("messages", () => {
    it("replaces the pending message with the result", async () => {
        await makeStore().dispatch(addItem.initiate({ data: "ok" }));

        expect(shown()).toEqual(["Adding", "Added"]);
        expect(closeSnackbar).toHaveBeenCalledOnce();
    });

    it("adds the reason from the server to an error", async () => {
        const body = { code: "NOT_FOUND", message: "Ingredient not found" };
        await makeStore().dispatch(tickItem.initiate(failed(body)));

        expect(shown()).toEqual(["Change not saved. Ingredient not found"]);
    });

    it("blames the connection when the server did not answer", async () => {
        await makeStore().dispatch(tickItem.initiate(failed()));

        expect(shown()[0]).toContain("No connection");
    });

    it("stays silent for reading data", async () => {
        await makeStore().dispatch(getItem.initiate(failed()));

        expect(shown()).toEqual([]);
    });
});
