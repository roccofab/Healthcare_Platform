import { Request, Response } from "express";
import prisma from "../config/prismaClient";

type DateRange = { gte: Date; lt: Date };

const getTodayRange = (): DateRange => {
    const now = new Date();
    return {
        gte: new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())),
        lt: new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + 1)),
    };
};

const getMonthRange = (): DateRange => {
    const now = new Date();
    return {
        gte: new Date(Date.UTC(now.getFullYear(), now.getMonth(), 1)),
        lt: new Date(Date.UTC(now.getFullYear(), now.getMonth() + 1, 1)),
    };
};

const getYearRange = (): DateRange => {
    const now = new Date();
    return {
        gte: new Date(Date.UTC(now.getFullYear(), 0, 1)),
        lt: new Date(Date.UTC(now.getFullYear() + 1, 0, 1)),
    };
};

const sendAppointmentCount = async (res: Response, date?: DateRange) => {
    try {
        const count = await prisma.appointment.count({
            where: date ? { date } : undefined,
        });
        return res.status(200).json({ count });
    } catch (error) {
        return res.status(500).json({ message: "Unable to count appointments", error });
    }
};

/**
 * @swagger
 * /api/reports/appointments/daily:
 *   get:
 *     summary: Count today's appointments
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       "200":
 *         description: Appointment count for the current day.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 count:
 *                   type: integer
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: ADMIN or EMPLOYEE role required.
 *       "500":
 *         description: Internal server error.
 */
export const countDailyAppointments = (_req: Request, res: Response) =>
    sendAppointmentCount(res, getTodayRange());

/**
 * @swagger
 * /api/reports/appointments/monthly:
 *   get:
 *     summary: Count this month's appointments
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       "200":
 *         description: Appointment count for the current month.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: ADMIN or EMPLOYEE role required.
 *       "500":
 *         description: Internal server error.
 */
export const countMonthlyAppointments = (_req: Request, res: Response) =>
    sendAppointmentCount(res, getMonthRange());

/**
 * @swagger
 * /api/reports/appointments/yearly:
 *   get:
 *     summary: Count this year's appointments
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       "200":
 *         description: Appointment count for the current year.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: ADMIN or EMPLOYEE role required.
 *       "500":
 *         description: Internal server error.
 */
export const countYearlyAppointments = (_req: Request, res: Response) =>
    sendAppointmentCount(res, getYearRange());

/**
 * @swagger
 * /api/reports/appointments/all:
 *   get:
 *     summary: Count all appointments
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       "200":
 *         description: Total appointment count.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: ADMIN or EMPLOYEE role required.
 *       "500":
 *         description: Internal server error.
 */
export const countAllAppointments = (_req: Request, res: Response) =>
    sendAppointmentCount(res);

/**
 * @swagger
 * /api/reports/appointments/canceled:
 *   get:
 *     summary: Count canceled appointments
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       "200":
 *         description: Total number of canceled appointments.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: ADMIN or EMPLOYEE role required.
 *       "500":
 *         description: Internal server error.
 */
export const countCanceledAppointments = async (_req: Request, res: Response) => {
    try {
        const count = await prisma.appointment.count({ where: { status: "CANCELED" } });
        return res.status(200).json({ count });
    } catch (error) {
        return res.status(500).json({ message: "Unable to count canceled appointments", error });
    }
};

/**
 * @swagger
 * /api/reports/appointments/completed:
 *   get:
 *     summary: Count completed appointments
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       "200":
 *         description: Total number of completed appointments.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: ADMIN or EMPLOYEE role required.
 *       "500":
 *         description: Internal server error.
 */
export const countCompletedAppointments = async (_req: Request, res: Response) => {
    try {
        const count = await prisma.appointment.count({ where: { status: "COMPLETED" } });
        return res.status(200).json({ count });
    } catch (error) {
        return res.status(500).json({ message: "Unable to count completed appointments", error });
    }
};

/**
 * @swagger
 * /api/reports/appointments/trends:
 *   get:
 *     summary: Get appointment trends over time
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: timeframe
 *         schema:
 *           type: string
 *           enum: [today, month, year, all]
 *         description: Time range and bucket granularity for the trend.
 *     responses:
 *       "200":
 *         description: Ordered appointment counts by hour, day, or month.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   label:
 *                     type: string
 *                   count:
 *                     type: integer
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: ADMIN or EMPLOYEE role required.
 *       "500":
 *         description: Internal server error.
 */
type AppointmentTrendPoint = { label: string; count: number };
type AppointmentTrendTimeframe = "today" | "month" | "year" | "all";

const getMonthKey = (date: Date) =>
    `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;

const getMonthLabel = (year: number, month: number) =>
    new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" })
        .format(new Date(Date.UTC(year, month, 1)));

const getMonthlyTrendPoints = (countsByMonth: Map<string, number>, start: Date, end: Date): AppointmentTrendPoint[] => {
    const points: AppointmentTrendPoint[] = [];
    const cursor = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1));
    const lastMonth = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), 1));

    while (cursor <= lastMonth) {
        const key = getMonthKey(cursor);
        points.push({
            label: getMonthLabel(cursor.getUTCFullYear(), cursor.getUTCMonth()),
            count: countsByMonth.get(key) ?? 0,
        });
        cursor.setUTCMonth(cursor.getUTCMonth() + 1);
    }

    return points;
};

export const getAppointmentTrends = async (req: Request, res: Response) => {
    try {
        const requestedTimeframe = req.query.timeframe;
        const timeframe: AppointmentTrendTimeframe =
            typeof requestedTimeframe === "string" &&
            ["today", "month", "year", "all"].includes(requestedTimeframe)
                ? requestedTimeframe as AppointmentTrendTimeframe
                : "all";

        if (timeframe === "today") {
            const entries = await prisma.appointment.groupBy({
                by: ["start_time"],
                where: { date: getTodayRange() },
                _count: { id: true },
                orderBy: { start_time: "asc" },
            });
            const countsByHour = new Map<number, number>();

            for (const entry of entries) {
                const hour = entry.start_time.getUTCHours();
                countsByHour.set(hour, (countsByHour.get(hour) ?? 0) + entry._count.id);
            }

            const points = Array.from({ length: 24 }, (_, hour) => ({
                label: `${String(hour).padStart(2, "0")}:00`,
                count: countsByHour.get(hour) ?? 0,
            }));
            return res.status(200).json(points);
        }

        const now = new Date();
        const range = timeframe === "month"
            ? getMonthRange()
            : timeframe === "year"
                ? getYearRange()
                : undefined;
        const entries = await prisma.appointment.groupBy({
            by: ["date"],
            ...(range && { where: { date: range } }),
            _count: { id: true },
            orderBy: { date: "asc" },
        });

        if (timeframe === "month") {
            const countsByDay = new Map<number, number>();
            for (const entry of entries) {
                const day = entry.date.getUTCDate();
                countsByDay.set(day, (countsByDay.get(day) ?? 0) + entry._count.id);
            }

            const daysInMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0)).getUTCDate();
            return res.status(200).json(Array.from({ length: daysInMonth }, (_, index) => {
                const day = index + 1;
                return { label: String(day), count: countsByDay.get(day) ?? 0 };
            }));
        }

        const countsByMonth = new Map<string, number>();
        for (const entry of entries) {
            const key = getMonthKey(entry.date);
            countsByMonth.set(key, (countsByMonth.get(key) ?? 0) + entry._count.id);
        }

        if (timeframe === "year") {
            const startOfYear = new Date(Date.UTC(now.getUTCFullYear(), 0, 1));
            const endOfYear = new Date(Date.UTC(now.getUTCFullYear(), 11, 1));
            return res.status(200).json(getMonthlyTrendPoints(countsByMonth, startOfYear, endOfYear));
        }

        if (entries.length === 0) {
            return res.status(200).json([]);
        }

        return res.status(200).json(getMonthlyTrendPoints(countsByMonth, entries[0].date, now));
    } catch (error) {
        return res.status(500).json({ message: "Unable to load appointment trends", error });
    }
};

/**
 * @swagger
 * /api/reports/financial:
 *   get:
 *     summary: Get financial report totals
 *     description: Collected amounts include completed payments; pending invoice totals are reported separately.
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       "200":
 *         description: Financial totals for all time, this month, and pending invoices.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 collectedTotal:
 *                   type: number
 *                 collectedThisMonth:
 *                   type: number
 *                 completedPayments:
 *                   type: integer
 *                 pendingInvoiceTotal:
 *                   type: number
 *                 pendingInvoices:
 *                   type: integer
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: ADMIN or EMPLOYEE role required.
 *       "500":
 *         description: Internal server error.
 */
export const getFinancialReport = async (_req: Request, res: Response) => {
    try {
        const completedPaymentFilter = {
            status: { equals: "COMPLETED", mode: "insensitive" as const },
        };
        const [allPayments, monthPayments, pendingInvoices] = await Promise.all([
            prisma.payment.aggregate({
                where: completedPaymentFilter,
                _sum: { amount: true },
                _count: { id: true },
            }),
            prisma.payment.aggregate({
                where: { ...completedPaymentFilter, paymentDate: getMonthRange() },
                _sum: { amount: true },
            }),
            prisma.invoices.aggregate({
                where: { status: "PENDING" },
                _sum: { total: true },
                _count: { id: true },
            }),
        ]);

        return res.status(200).json({
            collectedTotal: allPayments._sum.amount ?? 0,
            collectedThisMonth: monthPayments._sum.amount ?? 0,
            completedPayments: allPayments._count.id,
            pendingInvoiceTotal: pendingInvoices._sum.total ?? 0,
            pendingInvoices: pendingInvoices._count.id,
        });
    } catch (error) {
        return res.status(500).json({ message: "Unable to load financial report", error });
    }
};