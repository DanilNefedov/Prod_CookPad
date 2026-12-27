import { MongoMemoryReplSet } from "mongodb-memory-server";
import { type TestProject } from "vitest/node";

declare module "vitest" {
    export interface ProvidedContext {
        mongoUri: string;
    }
}

// Transactions need a replica set, one member is enough
export default async function setup(project: TestProject) {
    const server = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
    project.provide("mongoUri", server.getUri());

    return async () => {
        await server.stop();
    };
}
