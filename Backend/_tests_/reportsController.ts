import { describe, expect, it, vi } from "vitest";
import { countAllAppointments, countDailyAppointments, getAppointmentTrends, getFinancialReport } from "../controllers/reportsControllers";
import { getPrismaMock } from "./testSetup";
import { mockRequest, mockResponse } from "./testUtils";

const prismaMock = getPrismaMock();

describe("reportsController", () => {
    it("returns the total appointment count", async () => {
        vi.mocked(prismaMock.appointment.count).mockResolvedValueOnce(12);
        const response = mockResponse();

        await countAllAppointments(mockRequest(), response);

        expect(response.statusCode).toBe(200);
        expect(response.body).toEqual({ count: 12 });
        expect(prismaMock.appointment.count).toHaveBeenCalledWith({ where: undefined });
    });

    it("uses the current date range for the daily report", async () => {
        vi.mocked(prismaMock.appointment.count).mockResolvedValueOnce(2);
        const response = mockResponse();

        await countDailyAppointments(mockRequest(), response);

        const where = vi.mocked(prismaMock.appointment.count).mock.calls[0][0]?.where as any;
        expect(where.date.gte).toBeInstanceOf(Date);
        expect(where.date.lt.getTime() - where.date.gte.getTime()).toBe(24 * 60 * 60 * 1000);
    });

    it("returns a continuous hourly trend for today, including hours with no appointments", async () => {
        vi.mocked(prismaMock.appointment.groupBy).mockResolvedValueOnce([
            { start_time: new Date("1970-01-01T08:30:00Z"), _count: { id: 2 } },
            { start_time: new Date("1970-01-01T14:00:00Z"), _count: { id: 1 } },
        ] as any);
        const response = mockResponse();

        await getAppointmentTrends(mockRequest({ query: { timeframe: "today" } }), response);

        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveLength(24);
        expect(response.body).toEqual(expect.arrayContaining([
            { label: "00:00", count: 0 },
            { label: "08:00", count: 2 },
            { label: "14:00", count: 1 },
            { label: "23:00", count: 0 },
        ]));
        expect(prismaMock.appointment.groupBy).toHaveBeenCalledWith(expect.objectContaining({
            by: ["start_time"],
        }));
    });

    it("sums completed payments and pending invoices", async () => {
        vi.mocked(prismaMock.payment.aggregate)
            .mockResolvedValueOnce({ _sum: { amount: 250 }, _count: { id: 4 } })
            .mockResolvedValueOnce({ _sum: { amount: 50 } });
        vi.mocked(prismaMock.invoices.aggregate).mockResolvedValueOnce({ _sum: { total: 90 }, _count: { id: 2 } });
        const response = mockResponse();

        await getFinancialReport(mockRequest(), response);

        expect(response.statusCode).toBe(200);
        expect(response.body).toEqual({ collectedTotal: 250, collectedThisMonth: 50, completedPayments: 4, pendingInvoiceTotal: 90, pendingInvoices: 2 });
    });
});
