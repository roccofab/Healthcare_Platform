import { describe, expect, it, vi } from "vitest";
import { addDetail, getDetails } from "../controllers/detailsController";
import { addInvoice, addPayment, updateInvoice } from "../controllers/invoicesPaymentController";
import { getPrismaMock } from "./testSetup";
import { mockRequest, mockResponse } from "./testUtils";

const prismaMock = getPrismaMock();
describe("invoices and payments", () => {
    it("rejects an invoice with an invalid amount", async () => {
        const response = mockResponse();

        await addInvoice(mockRequest({ body: { appointmentId: 1, total: 0, status: "PENDING" } }), response);

        expect(response.statusCode).toBe(400);
        expect(prismaMock.appointment.findUnique).not.toHaveBeenCalled();
    });

    it("returns 404 when the invoice appointment does not exist", async () => {
        vi.mocked(prismaMock.appointment.findUnique).mockResolvedValueOnce(null);
        const response = mockResponse();

        await addInvoice(mockRequest({ body: { appointmentId: 3, total: 50, status: "PENDING" } }), response);

        expect(response.statusCode).toBe(404);
    });

    it("returns a conflict when an invoice already exists for the appointment", async () => {
        vi.mocked(prismaMock.appointment.findUnique).mockResolvedValueOnce({ id: 3 });
        vi.mocked(prismaMock.invoices.findUnique).mockResolvedValueOnce({ id: 8, appointmentId: 3 });
        const response = mockResponse();

        await addInvoice(mockRequest({
            body: { appointmentId: 3, invoiceDate: "2026-10-02", total: 50, status: "PAID" },
        }), response);

        expect(response.statusCode).toBe(409);
        expect(prismaMock.invoices.create).not.toHaveBeenCalled();
    });

    it("creates an invoice and initial payment when a payment method is provided", async () => {
        vi.mocked(prismaMock.appointment.findUnique).mockResolvedValueOnce({ id: 3 });
        vi.mocked(prismaMock.invoices.findUnique).mockResolvedValueOnce(null).mockResolvedValueOnce({ id: 9, total: 50 });
        vi.mocked(prismaMock.invoices.create).mockResolvedValueOnce({ id: 9 });
        vi.mocked(prismaMock.payment.create).mockResolvedValueOnce({ id: 11 });
        const response = mockResponse();

        await addInvoice(mockRequest({ body: { appointmentId: 3, invoiceDate: "2026-10-02", total: 50, status: "PAID", notes: "Paid at visit", paymentMethod: " cash " } }), response);

        expect(response.statusCode).toBe(201);
        expect(prismaMock.invoices.create).toHaveBeenCalledWith(expect.objectContaining({
            data: expect.objectContaining({
                invoiceDate: new Date("2026-10-02T00:00:00.000Z"),
                status: "PAID",
                notes: "Paid at visit",
            }),
        }));
        expect(prismaMock.payment.create).toHaveBeenCalledWith(expect.objectContaining({
            data: expect.objectContaining({
                amount: 50,
                method: "CASH",
                paymentDate: new Date("2026-10-02T00:00:00.000Z"),
                status: "COMPLETED",
            }),
        }));
    });

    it("rejects an invalid invoice date", async () => {
        const response = mockResponse();

        await addInvoice(mockRequest({
            body: { appointmentId: 3, invoiceDate: "2026-02-30", total: 50, status: "PENDING" },
        }), response);

        expect(response.statusCode).toBe(400);
        expect(prismaMock.appointment.findUnique).not.toHaveBeenCalled();
    });

    it("rejects an invalid invoice status", async () => {
        const response = mockResponse();

        await addInvoice(mockRequest({
            body: { appointmentId: 3, total: 50, status: "UNKNOWN" },
        }), response);

        expect(response.statusCode).toBe(400);
        expect(prismaMock.appointment.findUnique).not.toHaveBeenCalled();
    });

    it("updates the invoice status, issue date, and notes", async () => {
        vi.mocked(prismaMock.invoices.update).mockResolvedValueOnce({ id: 9, status: "PAID" });
        const response = mockResponse();

        await updateInvoice(mockRequest({
            params: { id: "9" },
            body: { status: "PAID", invoiceDate: "2026-10-02", notes: "Paid at visit" },
        }), response);

        expect(response.statusCode).toBe(200);
        expect(prismaMock.invoices.update).toHaveBeenCalledWith(expect.objectContaining({
            data: expect.objectContaining({
                status: "PAID",
                invoiceDate: new Date("2026-10-02T00:00:00.000Z"),
                notes: "Paid at visit",
            }),
        }));
    });

    it("adds a payment to an existing invoice", async () => {
        vi.mocked(prismaMock.invoices.findUnique).mockResolvedValueOnce({ id: 5 });
        vi.mocked(prismaMock.payment.create).mockResolvedValueOnce({ id: 12, amount: 20 });
        const response = mockResponse();

        await addPayment(mockRequest({ body: { invoiceId: 5, amount: 20, paymentDate: "2026-10-03", status: "COMPLETED" } }), response);

        expect(response.statusCode).toBe(201);
        expect(prismaMock.payment.create).toHaveBeenCalledOnce();
    });
});

describe("clinical details", () => {
    it("assigns the next version number to a detail", async () => {
        vi.mocked(prismaMock.appointment.findUnique).mockResolvedValueOnce({ id: 3 });
        vi.mocked(prismaMock.doctor.findUnique).mockResolvedValueOnce({ id: 4 });
        vi.mocked(prismaMock.details.count).mockResolvedValueOnce(2);
        vi.mocked(prismaMock.details.create).mockResolvedValueOnce({ id: 14, version: 3 });
        const response = mockResponse();

        await addDetail(mockRequest({ body: { appointmentId: 3, doctorId: 4, type: "DIAGNOSIS", content: "Follow-up" } }), response);

        expect(response.statusCode).toBe(201);
        expect(prismaMock.details.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ version: 3 }) }));
    });

    it("returns details ordered from newest to oldest", async () => {
        vi.mocked(prismaMock.details.findMany).mockResolvedValueOnce([{ id: 14 }]);
        const response = mockResponse();

        await getDetails(mockRequest(), response);

        expect(response.statusCode).toBe(200);
        expect(prismaMock.details.findMany).toHaveBeenCalledWith(expect.objectContaining({ orderBy: { createdAt: "desc" } }));
    });
});
