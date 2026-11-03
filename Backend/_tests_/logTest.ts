import express from "express";
import jwt from "jsonwebtoken";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { login } from "../controllers/authController";
import { authenticateToken, authRequest, loginLimiter } from "../middleware/auth";
import { authorizeRole } from "../middleware/authorize";
import { comparePassword } from "../utils/bcryptUtils";
import { getPrismaMock } from "./testSetup";
import { mockRequest, mockResponse } from "./testUtils";

const prismaMock = getPrismaMock();
const testSecret = "backend-test-secret";

beforeEach(() => {
    process.env.JWT_SECRET = testSecret;
});

describe("authentication middleware", () => {
    it("returns 401 when the bearer token is missing", () => {
        const response = mockResponse();
        const next = vi.fn();

        authenticateToken(mockRequest() as authRequest, response, next);

        expect(response.statusCode).toBe(401);
        expect(next).not.toHaveBeenCalled();
    });

    it("decodes a valid token and calls next", () => {
        const token = jwt.sign({ userId: 12, role: "ADMIN" }, testSecret);
        const req = mockRequest({ headers: { authorization: `Bearer ${token}` } }) as authRequest;
        const response = mockResponse();
        const next = vi.fn();

        authenticateToken(req, response, next);

        expect(req.user).toMatchObject({ userId: 12, role: "ADMIN" });
        expect(next).toHaveBeenCalledOnce();
    });

    it("rejects invalid tokens", () => {
        const response = mockResponse();
        const next = vi.fn();

        authenticateToken(mockRequest({ headers: { authorization: "Bearer invalid" } }) as authRequest, response, next);

        expect(response.statusCode).toBe(401);
        expect(next).not.toHaveBeenCalled();
    });

    it("limits login requests to three attempts per IP", async () => {
        const app = express();
        app.post("/login", loginLimiter, (_req, res) => res.sendStatus(200));

        const responses = [];
        for (let attempt = 0; attempt < 4; attempt += 1) {
            responses.push(await request(app).post("/login"));
        }

        expect(responses.slice(0, 3).every((response) => response.status === 200)).toBe(true);
        expect(responses[3].status).toBe(429);
    });
});

describe("authorizeRole middleware", () => {
    it("returns 401 when authenticateToken has not attached a user", () => {
        const response = mockResponse();
        const next = vi.fn();

        authorizeRole(["ADMIN"])(mockRequest() as authRequest, response, next);

        expect(response.statusCode).toBe(401);
        expect(next).not.toHaveBeenCalled();
    });

    it("returns 403 for an unauthorized role", () => {
        const response = mockResponse();
        const next = vi.fn();

        authorizeRole(["ADMIN"])(mockRequest({ user: { userId: 1, role: "EMPLOYEE" } }) as authRequest, response, next);

        expect(response.statusCode).toBe(403);
        expect(next).not.toHaveBeenCalled();
    });

    it("allows an authorized role", () => {
        const next = vi.fn();

        authorizeRole(["ADMIN", "EMPLOYEE"])(mockRequest({ user: { userId: 1, role: "EMPLOYEE" } }) as authRequest, mockResponse(), next);

        expect(next).toHaveBeenCalledOnce();
    });
});

describe("authController.login", () => {
    it("rejects missing email or password without querying the database", async () => {
        const response = mockResponse();

        await login(mockRequest({ body: { email: "admin@example.test" } }), response);

        expect(response.statusCode).toBe(400);
        expect(prismaMock.user.findUnique).not.toHaveBeenCalled();
    });

    it("rejects invalid credentials", async () => {
        vi.mocked(prismaMock.user.findUnique).mockResolvedValueOnce(null);
        const response = mockResponse();

        await login(mockRequest({ body: { email: "unknown@example.test", password: "bad" } }), response);

        expect(response.statusCode).toBe(401);
    });

    it("returns a token and user profile without exposing the password or hash", async () => {
        vi.mocked(prismaMock.user.findUnique).mockResolvedValueOnce({
            id: 7,
            name: "Admin",
            email: "admin@example.test",
            role: "ADMIN",
            password: "stored-hash",
            specialization: null,
        });
        vi.mocked(comparePassword).mockResolvedValueOnce(true);
        const response = mockResponse();
        const logSpy = vi.spyOn(console, "log").mockImplementation(() => undefined);

        await login(mockRequest({ body: { email: "admin@example.test", password: "secret" } }), response);

        expect(response.statusCode).toBe(200);
        expect(response.body).toMatchObject({ token: "test-token", user: { id: 7, role: "ADMIN" } });
        expect(JSON.stringify(response.body)).not.toContain("stored-hash");
        expect(logSpy).not.toHaveBeenCalled();
        logSpy.mockRestore();
    });
});
