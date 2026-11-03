import { describe, expect, it, vi } from "vitest";

vi.unmock("../config/prismaClient");

const integrationRequested = process.env.RUN_DB_INTEGRATION_TESTS === "true";
const testDatabaseUrl = process.env.TEST_DATABASE_URL;
const integrationEnabled = integrationRequested && Boolean(testDatabaseUrl);

if (integrationRequested && !integrationEnabled) {
    throw new Error("Set TEST_DATABASE_URL to run the database integration test.");
}

if (integrationEnabled) {
    process.env.DATABASE_URL = testDatabaseUrl;
}

describe("Prisma database connection", () => {
    it.skipIf(!integrationEnabled)("connects to the dedicated test database", async () => {
        const prismaModule = await import("../config/prismaClient.js");
        const prisma = prismaModule.default as unknown as {
            $queryRaw: (query: TemplateStringsArray) => Promise<unknown>;
            $disconnect: () => Promise<void>;
        };
        try {
            const result = await prisma.$queryRaw`SELECT 1`;
            expect(result).toBeTruthy();
        } finally {
            await prisma.$disconnect();
        }
    });
});
