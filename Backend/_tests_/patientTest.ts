import { describe, expect, it, vi } from "vitest";
import { addPatient, deletePatient, getByFiscalCode, updatePatient } from "../controllers/patientController";
import { getPrismaMock } from "./testSetup";
import { mockRequest, mockResponse } from "./testUtils";

const prismaMock = getPrismaMock();
describe("patientController", () => {
    it("creates a patient and links it to a user", async () => {
        vi.mocked(prismaMock.patient.create).mockResolvedValueOnce({ id: 10, name: "John Smith" });
        const response = mockResponse();

        await addPatient(mockRequest({ body: { name: "John Smith", userId: "4", fiscalCode: "RSSMRA80A01H501U" } }), response);

        expect(response.statusCode).toBe(201);
        expect(prismaMock.patient.create).toHaveBeenCalledWith(expect.objectContaining({
            data: expect.objectContaining({ name: "John Smith", user: { connect: { id: 4 } } }),
        }));
    });

    it("rejects a missing name or invalid user ID", async () => {
        const response = mockResponse();

        await addPatient(mockRequest({ body: { name: "John Smith", userId: "abc" } }), response);

        expect(response.statusCode).toBe(400);
        expect(prismaMock.patient.create).not.toHaveBeenCalled();
    });

    it("finds a patient by fiscal code", async () => {
        vi.mocked(prismaMock.patient.findUnique).mockResolvedValueOnce({ id: 10, fiscalCode: "RSSMRA80A01H501U" });
        const response = mockResponse();

        await getByFiscalCode(mockRequest({ query: { fiscalCode: "RSSMRA80A01H501U" } }), response);

        expect(response.statusCode).toBe(200);
        expect(prismaMock.patient.findUnique).toHaveBeenCalledWith(expect.objectContaining({ where: { fiscalCode: "RSSMRA80A01H501U" } }));
    });

    it("returns 404 when the patient does not exist during update or deletion", async () => {
        vi.mocked(prismaMock.patient.update).mockRejectedValueOnce({ code: "P2025" });
        vi.mocked(prismaMock.patient.delete).mockRejectedValueOnce({ code: "P2025" });
        const updateResponse = mockResponse();
        const deleteResponse = mockResponse();

        await updatePatient(mockRequest({ params: { id: "10" }, body: { name: "New name" } }), updateResponse);
        await deletePatient(mockRequest({ params: { id: "10" } }), deleteResponse);

        expect(updateResponse.statusCode).toBe(404);
        expect(deleteResponse.statusCode).toBe(404);
    });
});
