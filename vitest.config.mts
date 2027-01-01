import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
    resolve: {
        alias: {
            "@": path.resolve("."),
            // The real module throws outside a Next.js server build
            "server-only": path.resolve("node_modules/server-only/empty.js"),
        },
    },
    test: {
        globalSetup: "tests/support/database.ts",
        setupFiles: "tests/support/setup.ts",
        // next-auth imports "next/server" without the extension, only Vite can resolve it
        server: { deps: { inline: ["next-auth"] } },
        exclude: ["node_modules/**", ".next/**"],
        testTimeout: 20_000,
        // The first run downloads MongoDB
        hookTimeout: 600_000,
    },
});
