type Handler = (request: Request) => Promise<Response>;
type Options = { query?: Record<string, string>; body?: unknown };

// Calls a route handler the way the browser would and returns what it answered
export async function call(handler: Handler, { query = {}, body }: Options = {}) {
    const url = `http://localhost/api?${new URLSearchParams(query)}`;
    const request =
        body === undefined
            ? new Request(url)
            : new Request(url, { method: "POST", body: JSON.stringify(body) });
    const response = await handler(request);

    return { status: response.status, body: await response.json() };
}
