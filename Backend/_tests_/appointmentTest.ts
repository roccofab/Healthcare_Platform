import { describe, expect, it, vi } from "vitest";
import { createAppointment, deleteAppointment, updateAppointment } from "../controllers/appointmentController";
import { authRequest } from "../middleware/auth";
import { getPrismaMock } from "./testSetup";
import { mockRequest, mockResponse } from "./testUtils";

const prismaMock = getPrismaMock();
const validAppointment = {
    patientName: "John Smith",
    doctorName: "Dr. Taylor",
    description: "Routine check-up",
    date: "2026-10-15",
    start_time: "09:30",
    status: "scheduled",
};

describe("appointmentController", () => {
    it("creates an appointment with a default 30-minute duration and normalized status", async () => {
        vi.mocked(prismaMock.patient.findFirst).mockResolvedValueOnce({ id: 4 });
        vi.mocked(prismaMock.doctor.findFirst).mockResolvedValueOnce({ id: 8, user: { name: "Dr. Taylor" } });
        vi.mocked(prismaMock.appointment.findFirst).mockResolvedValueOnce(null);
        vi.mocked(prismaMock.appointment.create).mockResolvedValueOnce({ id: 21 });
        const response = mockResponse();

        await createAppointment(mockRequest({ body: validAppointment, user: { userId: 3, role: "ADMIN" } }) as authRequest, response);

        expect(response.statusCode).toBe(201);
        expect(prismaMock.appointment.create).toHaveBeenCalledWith(expect.objectContaining({
            data: expect.objectContaining({ status: "SCHEDULED", patient: { connect: { id: 4 } }, doctor: { connect: { id: 8 } } }),
        }));
        const createArgs = vi.mocked(prismaMock.appointment.create).mock.calls[0][0] as any;
        expect(createArgs.data.end_time.getTime() - createArgs.data.start_time.getTime()).toBe(30 * 60 * 1000);
    });

    it("rejects missing required fields or creator user", async () => {
        const response = mockResponse();

        await createAppointment(mockRequest({ body: validAppointment }) as authRequest, response);

        expect(response.statusCode).toBe(400);
        expect(prismaMock.appointment.create).not.toHaveBeenCalled();
    });

    it("rejects a booking when the doctor is already booked at the requested time", async () => {
        vi.mocked(prismaMock.patient.findFirst).mockResolvedValueOnce({ id: 4 });
        vi.mocked(prismaMock.doctor.findFirst).mockResolvedValueOnce({ id: 8, user: { name: "Dr. Taylor" } });
        vi.mocked(prismaMock.appointment.findFirst).mockResolvedValueOnce({ id: 19 });
        const response = mockResponse();

        await createAppointment(mockRequest({ body: validAppointment, user: { userId: 3, role: "ADMIN" } }) as authRequest, response);

        expect(response.statusCode).toBe(400);
        expect(prismaMock.appointment.create).not.toHaveBeenCalled();
    });

    it("updates and normalizes the status and end time", async () => {
        vi.mocked(prismaMock.appointment.update).mockResolvedValueOnce({ id: 21, status: "COMPLETED" });
        const response = mockResponse();

        await updateAppointment(mockRequest({ params: { id: "21" }, body: { status: " completed ", start_time: "10:00" } }), response);

        expect(response.statusCode).toBe(200);
        const updateArgs = vi.mocked(prismaMock.appointment.update).mock.calls[0][0] as any;
        expect(updateArgs.data.status).toBe("COMPLETED");
        expect(updateArgs.data.end_time.getTime() - updateArgs.data.start_time.getTime()).toBe(30 * 60 * 1000);
    });

    it("rejects an invalid status and an invalid ID", async () => {
        const invalidStatusResponse = mockResponse();
        await updateAppointment(mockRequest({ params: { id: "21" }, body: { status: "UNKNOWN" } }), invalidStatusResponse);
        const invalidIdResponse = mockResponse();
        await updateAppointment(mockRequest({ params: { id: "0" }, body: {} }), invalidIdResponse);

        expect(invalidStatusResponse.statusCode).toBe(400);
        expect(invalidIdResponse.statusCode).toBe(400);
        expect(prismaMock.appointment.update).not.toHaveBeenCalled();
    });

    it("returns 404 when the appointment to update does not exist", async () => {
        vi.mocked(prismaMock.appointment.update).mockRejectedValueOnce({ code: "P2025" });
        const response = mockResponse();

        await updateAppointment(mockRequest({ params: { id: "21" }, body: { description: "Updated appointment" } }), response);

        expect(response.statusCode).toBe(404);
    });

    it("deletes the specified appointment", async () => {
        vi.mocked(prismaMock.appointment.delete).mockResolvedValueOnce({ id: 21 });
        const response = mockResponse();

        await deleteAppointment(mockRequest({ params: { id: "21" } }), response);

        expect(response.statusCode).toBe(200);
        expect(prismaMock.appointment.delete).toHaveBeenCalledWith({ where: { id: 21 } });
    });
});
