import { describe, expect, it, vi } from "vitest";
import { addDoctor, deleteDoctor, getDoctors } from "../controllers/doctorController";
import { getPrismaMock } from "./testSetup";
import { mockRequest, mockResponse } from "./testUtils";

const prismaMock = getPrismaMock();
describe("doctorController", () => {
    it("rejects creation without a user ID or contact details", async () => {
        const response = mockResponse();

        await addDoctor(mockRequest({ body: { specialization: "Cardiology" } }), response);

        expect(response.statusCode).toBe(400);
        expect(prismaMock.doctor.create).not.toHaveBeenCalled();
    });

    it("rejects linking a user who already has a doctor profile", async () => {
        vi.mocked(prismaMock.user.findUnique).mockResolvedValueOnce({ id: 6, doctor: { id: 2 } });
        const response = mockResponse();

        await addDoctor(mockRequest({ body: { userId: 6 } }), response);

        expect(response.statusCode).toBe(409);
    });

    it("creates a profile and updates the user's specialization in a transaction", async () => {
        vi.mocked(prismaMock.user.findUnique).mockResolvedValueOnce({ id: 6, specialization: "Doctor", doctor: null, email: "doc@example.test", phoneNumber: "555" });
        vi.mocked(prismaMock.doctor.create).mockResolvedValueOnce({ id: 2, userId: 6 });
        vi.mocked(prismaMock.$transaction).mockImplementationOnce(async (callback: any) => callback(prismaMock));
        const response = mockResponse();

        await addDoctor(mockRequest({ body: { userId: 6, specialization: "Cardiology" } }), response);

        expect(response.statusCode).toBe(201);
        expect(prismaMock.user.update).toHaveBeenCalledWith(expect.objectContaining({ where: { id: 6 } }));
        expect(prismaMock.doctor.create).toHaveBeenCalledOnce();
    });

    it("returns doctors with contact details and appointment counts", async () => {
        vi.mocked(prismaMock.doctor.findMany).mockResolvedValueOnce([{
            id: 2,
            userId: 6,
            specialization: "General",
            user: { name: "Dr. Taylor", email: "doc@example.test", phoneNumber: "555", specialization: null },
            _count: { appointments: 3 },
        }]);
        const response = mockResponse();

        await getDoctors(mockRequest(), response);

        expect(response.statusCode).toBe(200);
        expect(response.body).toEqual([expect.objectContaining({ id: 2, name: "Dr. Taylor", specialization: "General", _count: { appointments: 3 } })]);
    });

    it("deletes the doctor profile", async () => {
        vi.mocked(prismaMock.doctor.delete).mockResolvedValueOnce({ id: 2 });
        const response = mockResponse();

        await deleteDoctor(mockRequest({ params: { id: "2" } }), response);

        expect(response.statusCode).toBe(200);
        expect(prismaMock.doctor.delete).toHaveBeenCalledWith({ where: { id: 2 } });
    });
});
