import { Request, Response } from "express";
import prisma from "../config/prismaClient";

/**
 * @swagger
 * /api/invoices:
 *   post:
 *     summary: Create an invoice
 *     tags: [Invoices]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [appointmentId, total, status]
 *             properties:
 *               appointmentId:
 *                 type: integer
 *               invoiceDate:
 *                 type: string
 *                 format: date
 *               total:
 *                 type: number
 *                 exclusiveMinimum: 0
 *               status:
 *                 type: string
 *                 enum: [PENDING, PAID, OVERDUE, CANCELED]
 *               paymentMethod:
 *                 type: string
 *                 enum: [CASH, CREDIT_CARD, BANK_TRANSFER, CHECK, OTHER]
 *     responses:
 *       "201":
 *         description: Invoice created, with related appointment and payments.
 *       "400":
 *         description: Invalid fields or an invoice already exists for the appointment.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: Administrator role required.
 *       "404":
 *         description: Appointment not found.
 *       "500":
 *         description: Internal server error.
 */
export const addInvoice = async (req: Request, res: Response) => {
    try {
        const { appointmentId, invoiceDate, total, status, notes, paymentMethod } = req.body;
        const parsedAppointmentId = Number(appointmentId);
        const parsedTotal = Number(total);
        const parsedInvoiceDate = invoiceDate === undefined ? new Date() : parseDateOnly(invoiceDate);
        const validStatuses = ["PENDING", "PAID", "OVERDUE", "CANCELED"];

        if (
            !parsedAppointmentId ||
            isNaN(parsedAppointmentId) ||
            !parsedTotal ||
            isNaN(parsedTotal) ||
            !validStatuses.includes(status) ||
            !parsedInvoiceDate
        ) {
            return res.status(400).json({ message: "appointmentId, positive total, valid status and invoiceDate are required" });
        }

        const appointment = await prisma.appointment.findUnique({
            where: { id: parsedAppointmentId },
        });

        if (!appointment) {
            return res.status(404).json({ message: "Appointment not found" });
        }

        const existingInvoice = await prisma.invoices.findUnique({
            where: { appointmentId: parsedAppointmentId },
            include: {
                appointment: {
                    include: {
                        patient: true,
                        doctor: true,
                    },
                },
                payments: true,
            },
        });

        if (existingInvoice) {
            return res.status(409).json({
                message: "Invoice already exists for this appointment",
                invoice: existingInvoice,
            });
        }

        const invoice = await prisma.invoices.create({
            data: {
                appointment: {
                    connect: { id: parsedAppointmentId },
                },
                invoiceDate: parsedInvoiceDate,
                total: parsedTotal,
                status,
                ...(notes !== undefined && { notes }),
            },
        });

        const normalizedMethod = typeof paymentMethod === 'string' && paymentMethod.trim()
            ? paymentMethod.trim().toUpperCase()
            : null;

        if (normalizedMethod) {
            await prisma.payment.create({
                data: {
                    amount: parsedTotal,
                    paymentDate: parsedInvoiceDate,
                    method: normalizedMethod as any,
                    status: 'COMPLETED',
                    invoice: {
                        connect: { id: invoice.id },
                    },
                },
            });
        }

        const createdInvoice = await prisma.invoices.findUnique({
            where: { id: invoice.id },
            include: {
                appointment: {
                    include: {
                        patient: true,
                        doctor: true,
                    },
                },
                payments: true,
            },
        });

        return res.status(201).json(createdInvoice ?? invoice);
    } catch (error) {
        console.error("Error while adding invoice:", error);
        if (getPrismaErrorCode(error) === "P2002") {
            return res.status(409).json({ message: "An invoice already exists for this appointment" });
        }
        return res.status(500).json({ message: "server error while adding new invoice" });
    }
};

const parseDateOnly = (value: unknown): Date | null => {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return null;
    }

    const date = new Date(`${value}T00:00:00.000Z`);
    return date.toISOString().slice(0, 10) === value ? date : null;
};

const getPrismaErrorCode = (error: unknown): string | undefined => {
    if (typeof error === "object" && error !== null && "code" in error && typeof error.code === "string") {
        return error.code;
    }
    return undefined;
};

/**
 * @swagger
 * /api/payments:
 *   post:
 *     summary: Add a payment to an invoice
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [invoiceId, amount, paymentDate, status]
 *             properties:
 *               invoiceId:
 *                 type: integer
 *               amount:
 *                 type: number
 *                 exclusiveMinimum: 0
 *               paymentDate:
 *                 type: string
 *                 format: date-time
 *               status:
 *                 type: string
 *     responses:
 *       "201":
 *         description: Payment created.
 *       "400":
 *         description: Missing or invalid payment fields.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: Administrator role required.
 *       "404":
 *         description: Invoice not found.
 *       "500":
 *         description: Internal server error.
 */
export const addPayment = async (req: Request, res: Response) => {
    try {
        const { invoiceId, amount, paymentDate, status } = req.body;
        const parsedInvoiceId = Number(invoiceId);
        const parsedAmount = Number(amount);

        if (
            !parsedInvoiceId ||
            isNaN(parsedInvoiceId) ||
            !parsedAmount ||
            isNaN(parsedAmount) ||
            !paymentDate ||
            !status
        ) {
            return res.status(400).json({ message: "invoiceId, amount, paymentDate and status are required" });
        }

        const invoice = await prisma.invoices.findUnique({
            where: { id: parsedInvoiceId },
        });

        if (!invoice) {
            return res.status(404).json({ message: "Invoice not found" });
        }

        const payment = await prisma.payment.create({
            data: {
                amount: parsedAmount,
                paymentDate: new Date(paymentDate),
                status,
                invoice: {
                    connect: { id: parsedInvoiceId },
                },
            },
        });

        return res.status(201).json(payment);
    } catch (error) {
        return res.status(500).json({ message: "server error while adding new payment" });
    }
};

/**
 * @swagger
 * /api/invoices:
 *   get:
 *     summary: Get all invoices
 *     tags: [Invoices]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       "200":
 *         description: Invoices including appointments, patients, doctors, and payments.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: Administrator role required.
 *       "500":
 *         description: Internal server error.
 */
export const getInvoices = async (req: Request, res: Response) => {
    try {
        const invoices = await prisma.invoices.findMany({
            include: {
                appointment: {
                    include: {
                        patient: true,
                        doctor: true,
                    },
                },
                payments: true,
            },
        });

        return res.status(200).json(invoices);
    } catch (error) {
        return res.status(500).json({ message: "server error while getting invoices" });
    }
};

/**
 * @swagger
 * /api/invoices/{id}:
 *   get:
 *     summary: Get an invoice by ID
 *     tags: [Invoices]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *     responses:
 *       "200":
 *         description: Invoice including appointment, patient, doctor, and payments.
 *       "400":
 *         description: Missing or invalid invoice ID.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: Administrator role required.
 *       "404":
 *         description: Invoice not found.
 *       "500":
 *         description: Internal server error.
 */
export const getInvoicebyId = async (req: Request, res: Response) => {
    try {
        const invoiceId = Number(req.params.id ?? req.body.id);

        if (!invoiceId || isNaN(invoiceId)) {
            return res.status(400).json({ message: "Missing or invalid invoice id" });
        }

        const invoice = await prisma.invoices.findUnique({
            where: { id: invoiceId },
            include: {
                appointment: {
                    include: {
                        patient: true,
                        doctor: true,
                    },
                },
                payments: true,
            },
        });

        if (!invoice) {
            return res.status(404).json({ message: "Invoice not found" });
        }

        return res.status(200).json(invoice);
    } catch (error) {
        return res.status(500).json({ message: "server error while getting invoice by id" });
    }
};

/**
 * @swagger
 * /api/invoices/appointment/{appId}:
 *   get:
 *     summary: Get an invoice by appointment ID
 *     tags: [Invoices]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: appId
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *     responses:
 *       "200":
 *         description: Invoice including appointment, patient, doctor, and payments.
 *       "400":
 *         description: Missing or invalid appointment ID.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: Administrator role required.
 *       "404":
 *         description: Invoice not found.
 *       "500":
 *         description: Internal server error.
 */
export const getInvoiceByAppId = async (req: Request, res: Response) => {
    try {
        const appointmentId = Number(req.params.appId ?? req.body.appId);

        if (!appointmentId || isNaN(appointmentId)) {
            return res.status(400).json({ message: "Missing or invalid appointment id" });
        }

        const invoice = await prisma.invoices.findUnique({
            where: { appointmentId },
            include: {
                appointment: {
                    include: {
                        patient: true,
                        doctor: true,
                    },
                },
                payments: true,
            },
        });

        if (!invoice) {
            return res.status(404).json({ message: "Invoice not found" });
        }

        return res.status(200).json(invoice);
    } catch (error) {
        return res.status(500).json({ message: "server error while getting invoice by appointment id" });
    }
};

/**
 * @swagger
 * /api/payments:
 *   get:
 *     summary: Get all payments
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       "200":
 *         description: Payments including their invoice and appointment.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: Administrator role required.
 *       "500":
 *         description: Internal server error.
 */
export const getPayments = async (req: Request, res: Response) => {
    try {
        const payments = await prisma.payment.findMany({
            include: {
                invoice: {
                    include: {
                        appointment: true,
                    },
                },
            },
        });

        return res.status(200).json(payments);
    } catch (error) {
        return res.status(500).json({ message: "server error while getting payments" });
    }
};

/**
 * @swagger
 * /api/invoices/date/{date}:
 *   get:
 *     summary: Get invoices issued on a date
 *     tags: [Invoices]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: date
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         example: "2026-10-03"
 *     responses:
 *       "200":
 *         description: Invoices issued on the requested date.
 *       "400":
 *         description: Date must use YYYY-MM-DD format.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: Administrator role required.
 *       "500":
 *         description: Internal server error.
 */
export const getInvoicesByDate = async (req: Request, res: Response) => {
    try {
        const dateParam = req.params.date;
        // Handle case where date might be an array
        const date = Array.isArray(dateParam) ? dateParam[0] : dateParam;

        if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({ message: "Date must be in YYYY-MM-DD format" });
        }

        const startDate = new Date(`${date}T00:00:00Z`);
        const endDate = new Date(`${date}T23:59:59Z`);

        const invoices = await prisma.invoices.findMany({
            where: {
                invoiceDate: {
                    gte: startDate,
                    lte: endDate,
                },
            },
            include: {
                appointment: {
                    include: {
                        patient: true,
                        doctor: true,
                    },
                },
                payments: true,
            },
            orderBy: { createdAt: 'desc' },
        });

        return res.status(200).json(invoices);
    } catch (error) {
        return res.status(500).json({ message: "server error while getting invoices by date" });
    }
};

/**
 * @swagger
 * /api/invoices/{id}:
 *   put:
 *     summary: Update an invoice
 *     tags: [Invoices]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               total:
 *                 type: number
 *               status:
 *                 type: string
 *                 enum: [PENDING, PAID, OVERDUE, CANCELED]
 *               dueDate:
 *                 type: string
 *                 format: date-time
 *               invoiceDate:
 *                 type: string
 *                 format: date
 *               notes:
 *                 type: string
 *     responses:
 *       "200":
 *         description: Invoice updated.
 *       "400":
 *         description: Invalid invoice ID.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: Administrator role required.
 *       "500":
 *         description: Internal server error.
 */
export const updateInvoice = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { total, status, invoiceDate, notes } = req.body;
        const parsedId = Number(id);
        const parsedInvoiceDate = invoiceDate === undefined ? undefined : parseDateOnly(invoiceDate);
        const validStatuses = ["PENDING", "PAID", "OVERDUE", "CANCELED"];

        if (!parsedId || isNaN(parsedId)) {
            return res.status(400).json({ message: "Invalid invoice ID" });
        }

        if (status !== undefined && !validStatuses.includes(status)) {
            return res.status(400).json({ message: "Invalid invoice status" });
        }

        if (invoiceDate !== undefined && !parsedInvoiceDate) {
            return res.status(400).json({ message: "invoiceDate must be a valid YYYY-MM-DD date" });
        }

        const invoice = await prisma.invoices.update({
            where: { id: parsedId },
            data: {
                ...(total && { total: Number(total) }),
                ...(status && { status }),
                ...(parsedInvoiceDate && { invoiceDate: parsedInvoiceDate }),
                ...(notes !== undefined && { notes }),
            },
            include: {
                appointment: {
                    include: {
                        patient: true,
                        doctor: true,
                    },
                },
                payments: true,
            },
        });

        return res.status(200).json(invoice);
    } catch (error) {
        console.error("Error while updating invoice:", error);
        if (getPrismaErrorCode(error) === "P2025") {
            return res.status(404).json({ message: "Invoice not found" });
        }
        return res.status(500).json({ message: "server error while updating invoice" });
    }
};

/**
 * @swagger
 * /api/invoices/{id}:
 *   delete:
 *     summary: Delete an invoice
 *     tags: [Invoices]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *     responses:
 *       "200":
 *         description: Invoice deleted. Related payments are deleted as well.
 *       "400":
 *         description: Invalid invoice ID.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: Administrator role required.
 *       "500":
 *         description: Internal server error.
 */
export const deleteInvoice = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const parsedId = Number(id);

        if (!parsedId || isNaN(parsedId)) {
            return res.status(400).json({ message: "Invalid invoice ID" });
        }

        await prisma.invoices.delete({
            where: { id: parsedId },
        });

        return res.status(200).json({ message: "Invoice deleted successfully" });
    } catch (error) {
        return res.status(500).json({ message: "server error while deleting invoice" });
    }
};
