import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

/** The only API client. Features add their requests with `injectEndpoints`. */
export const baseApi = createApi({
    reducerPath: "api",
    baseQuery: fetchBaseQuery({ baseUrl: "/api" }),
    tagTypes: [],
    endpoints: () => ({}),
});
