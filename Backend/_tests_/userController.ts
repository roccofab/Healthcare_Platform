import { describe, expect, it, vi } from "vitest";
import { addUser, deleteUser, updateUser } from "../controllers/userController";
import { hashPassword } from "../utils/bcryptUtils";
import { getPrismaMock } from "./testSetup";
import { mockRequest, mockResponse } from "./testUtils";

const prismaMock = getPrismaMock();

describe("userController", () => {
    it("hashes the password and normalizes the specialization", async () => {
        vi.mocked(prismaMock.user.create).mockResolvedValueOnce({ id: 5, email: "staff@example.test" });
        const response = mockResponse();

        await addUser(mockRequest({
            body: {
                name: "Staff Member",
                email: "staff@example.test",
                password: "plain-secret",
                role: "EMPLOYEE",
                phoneNumber: "5551234",
                specialization: "   ",
            }
        }), response);

        expect(response.statusCode).toBe(201);
        expect(hashPassword).toHaveBeenCalledWith("plain-secret");
        expect(prismaMock.user.create).toHaveBeenCalledWith(expect.objectContaining({
            data: expect.objectContaining({ password: "hashed:plain-secret", specialization: "Employee Administrative" }),
        }));
    });

    it("rejects missing required fields and maps duplicate email errors to 409", async () => {
        const missingResponse = mockResponse();
        await addUser(mockRequest({ body: { email: "staff@example.test" } }), missingResponse);
        vi.mocked(prismaMock.user.create).mockRejectedValueOnce({ code: "P2002", meta: { target: ["email"] } });
        const duplicateResponse = mockResponse();
        await addUser(mockRequest({ body: { name: "Staff", email: "staff@example.test", password: "pass", role: "EMPLOYEE", phoneNumber: "5551234" } }), duplicateResponse);

        expect(missingResponse.statusCode).toBe(400);
        expect(duplicateResponse.statusCode).toBe(409);
    });

    it("normalizes fields during update", async () => {
        vi.mocked(prismaMock.user.update).mockResolvedValueOnce({ id: 5, name: "New name" });
        const response = mockResponse();

        await updateUser(mockRequest({ params: { id: "5" }, body: { name: "  New name  ", email: " staff@example.test " } }), response);

        expect(response.statusCode).toBe(200);
        expect(prismaMock.user.update).toHaveBeenCalledWith(expect.objectContaining({
            data: { name: "New name", email: "staff@example.test" },
        }));
    });

    it("prevents deletion when appointments created by the user exist", async () => {
        vi.mocked(prismaMock.user.findUnique).mockResolvedValueOnce({ id: 5, name: "Staff" });
        vi.mocked(prismaMock.appointment.count).mockResolvedValueOnce(1);
        vi.mocked(prismaMock.details.count).mockResolvedValueOnce(0);
        const response = mockResponse();

        await deleteUser(mockRequest({ params: { id: "5" } }), response);

        expect(response.statusCode).toBe(409);
        expect(prismaMock.user.delete).not.toHaveBeenCalled();
    });
});
