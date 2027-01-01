import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "@/shared/client/base-api";
import { createNoticesMiddleware } from "@/shared/client/notices";

// Every feature adds its notices here
const notices = {};

export const makeStore = () =>
    configureStore({
        reducer: { [baseApi.reducerPath]: baseApi.reducer },
        middleware: (getDefault) =>
            getDefault().concat(baseApi.middleware, createNoticesMiddleware(notices)),
    });
