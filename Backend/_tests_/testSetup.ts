import { afterEach, vi } from "vitest";

const prismaMock = vi.hoisted(() => ({
    user: { findUnique: vi.fn(), findFirst: vi.fn(), findMany: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
    patient: { findFirst: vi.fn(), findUnique: vi.fn(), findMany: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn(), updateMany: vi.fn() },
    doctor: { findFirst: vi.fn(), findUnique: vi.fn(), findMany: vi.fn(), create: vi.fn(), delete: vi.fn() },
    appointment: { findFirst: vi.fn(), findUnique: vi.fn(), findMany: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn(), count: vi.fn(), groupBy: vi.fn() },
    invoices: { findUnique: vi.fn(), findMany: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn(), aggregate: vi.fn() },
    payment: { findMany: vi.fn(), create: vi.fn(), aggregate: vi.fn() },
    details: { count: vi.fn(), create: vi.fn(), findMany: vi.fn() },
    $transaction: vi.fn(),
}));

const utilityMocks = vi.hoisted(() => ({
    hashPassword: vi.fn(async (password: string) => `hashed:${password}`),
    comparePassword: vi.fn(async () => true),
    generateToken: vi.fn(() => "test-token"),
}));

vi.mock("../config/prismaClient", () => ({ default: prismaMock }));
vi.mock("../utils/bcryptUtils", () => ({
    hashPassword: utilityMocks.hashPassword,
    comparePassword: utilityMocks.comparePassword,
}));
vi.mock("../utils/generateToken", () => ({ generateToken: utilityMocks.generateToken }));

export function getPrismaMock() {
    return prismaMock;
}

afterEach(() => {
    vi.clearAllMocks();
});
