import { Request, Response } from "express";
import prisma from "../config/prismaClient";
import { appointmentInclude, parseDateOnly, parseTimeOnly } from "../utils/prismaMappers";
import { authRequest } from "../middleware/auth";

const normalizeName = (name: string) => name.trim().replace(/\s+/g, " ");

const findPatientByName = (name: string) => {
    const normalizedName = normalizeName(name);
    return prisma.patient.findFirst({
        where: {
            OR: [
                { name: { equals: normalizedName, mode: "insensitive" } },
                { user: { name: { equals: normalizedName, mode: "insensitive" } } },
            ],
        },
    });
};

const findDoctorByName = (name: string) => {
    const normalizedName = normalizeName(name);
    return prisma.doctor.findFirst({
        where: { user: { name: { equals: normalizedName, mode: "insensitive" } } },
        include: { user: true },
    });
};

const getEndTime = (startTime: Date, endTime?: unknown) => {
    if (endTime !== undefined) {
        return parseTimeOnly(endTime);
    }

    return new Date(startTime.getTime() + 30 * 60 * 1000);
};

const allowedAppointmentStatuses = new Set(['SCHEDULED', 'COMPLETED', 'CANCELED']);
const allowedPaymentMethods = new Set(['CASH', 'CREDIT_CARD', 'BANK_TRANSFER', 'CHECK', 'OTHER']);

const normalizeAppointmentStatus = (value: unknown): string | null => {
    if (typeof value !== 'string') {
        return null;
    }

    const normalized = value.trim().toUpperCase();
    return allowedAppointmentStatuses.has(normalized) ? normalized : null;
};

const normalizePaymentMethod = (value: unknown): string | null => {
    if (typeof value !== 'string') {
        return null;
    }

    const normalized = value.trim().toUpperCase();
    return allowedPaymentMethods.has(normalized) ? normalized : null;
};

/**
 * @swagger
 * /api/appointments:
 *   post:
 *     summary: Create an appointment
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [patientName, doctorName, description, date, start_time, status]
 *             properties:
 *               patientName:
 *                 type: string
 *                 example: Mario Rossi
 *               doctorName:
 *                 type: string
 *                 example: Laura Bianchi
 *               description:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date
 *                 example: "2026-10-03"
 *               start_time:
 *                 type: string
 *                 example: "09:30"
 *               end_time:
 *                 type: string
 *                 description: Defaults to 30 minutes after start_time when omitted.
 *                 example: "10:00"
 *               status:
 *                 type: string
 *                 enum: [SCHEDULED, COMPLETED, CANCELED]
 *               paymentMethod:
 *                 type: string
 *                 nullable: true
 *                 enum: [CASH, CREDIT_CARD, BANK_TRANSFER, CHECK, OTHER]
 *     responses:
 *       "201":
 *         description: Appointment created.
 *       "400":
 *         description: Missing or invalid fields, or doctor unavailable.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: Role not authorized.
 *       "404":
 *         description: Patient or doctor not found.
 *       "500":
 *         description: Internal server error.
 */
export const createAppointment = async (req: authRequest, res: Response) => {
    try {
        const {
            patientName,
            doctorName,
            description,
            date,
            start_time,
            end_time,
            status,
            paymentMethod,
        } = req.body;

        const dateValue = parseDateOnly(date);
        const startTimeValue = parseTimeOnly(start_time);
        const endTimeValue = getEndTime(startTimeValue ?? new Date(0), end_time);
        const normalizedStatus = normalizeAppointmentStatus(status);
        const normalizedPaymentMethod = normalizePaymentMethod(paymentMethod);

        if (!patientName || !doctorName || !description || !dateValue || !startTimeValue || !endTimeValue || !normalizedStatus || !req.user?.userId) {
            return res.status(400).json({ message: "Missing or invalid fields" });
        }

        const patient = await findPatientByName(patientName);
        const doctor = await findDoctorByName(doctorName);

        if (!patient || !doctor) {
            return res.status(404).json({
                message: `${patient ? "" : "Patient"}${!patient && !doctor ? " or " : ""}${doctor ? "" : "Doctor"} not found`,
            });
        }

        const docBooked = await prisma.appointment.findFirst({
            where: { doctorId: doctor.id, date: dateValue, start_time: startTimeValue },
        });
        if (docBooked) {
            return res.status(400).json({ message: "Doctor is not available at this date and time" });
        }

        const appointment = await prisma.appointment.create({
            data: {
                description,
                date: dateValue,
                start_time: startTimeValue,
                end_time: endTimeValue,
                status: normalizedStatus as any,
                paymentMethod: normalizedPaymentMethod as any,
                patient: { connect: { id: patient.id } },
                createdBy: { connect: { id: req.user.userId } },
                doctor: { connect: { id: doctor.id } },
            },
            include: appointmentInclude,
        });

        return res.status(201).json(appointment);
    } catch (error) {
        return res.status(500).json({ message: "Server error while creating new appointment record", error });
    }
};

/**
 * @swagger
 * /api/appointments:
 *   get:
 *     summary: Get all appointments
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       "200":
 *         description: List of appointments including patient, doctor, creator, and invoice.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: Role not authorized.
 *       "500":
 *         description: Internal server error.
 */
export const getAppointments = async (req: Request, res: Response) => {
    try {
        const appointments = await prisma.appointment.findMany({
            include: appointmentInclude,
        });

        return res.status(200).json(appointments);
    } catch (error) {
        return res.status(500).json({ message: "server error while getting appointments", error });
    }
};

/**
 * @swagger
 * /api/appointments/by-date:
 *   get:
 *     summary: Filter appointments by date
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: date
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         example: "2026-10-03"
 *     responses:
 *       "200":
 *         description: Appointments on the requested date.
 *       "400":
 *         description: Missing or invalid date.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: Role not authorized.
 *       "500":
 *         description: Internal server error.
 */
export const filterByDate = async (req: Request, res: Response) => {
    try {
        const query = req.query.date as string;
        if (!query) {
            return res.status(400).json({ message: "Missing date column" });
        }

        const dateValue = new Date(query);
        if (isNaN(dateValue.getTime())) {
            return res.status(400).json({ message: "Invalid date" });
        }

        const appointments = await prisma.appointment.findMany({
            where: { date: dateValue },
            include: appointmentInclude,
        });

        return res.status(200).json(appointments);
    } catch (error) {
        return res.status(500).json({ message: "server error while getting appointments by date", error });
    }
};

/**
 * @swagger
 * /api/appointments/by-doctor:
 *   get:
 *     summary: Filter appointments by doctor
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: doctorId
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *     responses:
 *       "200":
 *         description: Appointments for the requested doctor.
 *       "400":
 *         description: Missing or invalid doctor ID.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: Role not authorized.
 *       "500":
 *         description: Internal server error.
 */
export const filterByDoctorId = async (req: Request, res: Response) => {
    try {
        const doctorId = Number(req.query.doctorId);
        if (!doctorId || isNaN(doctorId)) {
            return res.status(400).json({ message: "Missing doctorId or invalid value" });
        }

        const appointments = await prisma.appointment.findMany({
            where: { doctorId },
            include: appointmentInclude,
        });

        return res.status(200).json(appointments);
    } catch (error) {
        return res.status(500).json({ message: "server error while getting appointment filtered by doctorId" });
    }
};

/**
 * @swagger
 * /api/appointments/by-patient:
 *   get:
 *     summary: Filter appointments by patient
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: patientId
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *     responses:
 *       "200":
 *         description: Appointments for the requested patient.
 *       "400":
 *         description: Missing or invalid patient ID.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: Role not authorized.
 *       "500":
 *         description: Internal server error.
 */
export const filterByPatientId = async (req: Request, res: Response) => {
    try {
        const patientId = Number(req.query.patientId);
        if (!patientId || isNaN(patientId)) {
            return res.status(400).json({ message: "Missing patientId or invalid value" });
        }

        const appointments = await prisma.appointment.findMany({
            where: { patientId },
            include: appointmentInclude,
        });

        return res.status(200).json(appointments);
    } catch (error) {
        return res.status(500).json({ message: "server error while getting appointments filtered by patientId" });
    }
};

/**
 * @swagger
 * /api/appointments/{id}:
 *   put:
 *     summary: Update an appointment
 *     tags: [Appointments]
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
 *               patientName:
 *                 type: string
 *               doctorName:
 *                 type: string
 *               description:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date
 *               start_time:
 *                 type: string
 *                 example: "09:30"
 *               end_time:
 *                 type: string
 *                 example: "10:00"
 *               status:
 *                 type: string
 *                 enum: [SCHEDULED, COMPLETED, CANCELED]
 *               paymentMethod:
 *                 type: string
 *                 nullable: true
 *                 enum: [CASH, CREDIT_CARD, BANK_TRANSFER, CHECK, OTHER]
 *     responses:
 *       "200":
 *         description: Appointment updated.
 *       "400":
 *         description: Invalid ID or fields.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: Role not authorized.
 *       "404":
 *         description: Appointment, patient, or doctor not found.
 *       "500":
 *         description: Internal server error.
 */
export const updateAppointment = async (req: Request, res: Response) => {
    try {
        const appointmentId = Number(req.params.id);
        if (!Number.isInteger(appointmentId) || appointmentId <= 0) {
            return res.status(400).json({ message: "A valid appointment id is required" });
        }

        const { patientName, doctorName, description, date, start_time, end_time, status, paymentMethod } = req.body;
        const data: Record<string, unknown> = {};

        if (patientName !== undefined) {
            const patient = await findPatientByName(patientName);
            if (!patient) return res.status(404).json({ message: "Patient not found" });
            data.patient = { connect: { id: patient.id } };
        }
        if (doctorName !== undefined) {
            const doctor = await findDoctorByName(doctorName);
            if (!doctor) return res.status(404).json({ message: "Doctor not found" });
            data.doctor = { connect: { id: doctor.id } };
        }
        if (description !== undefined) data.description = String(description).trim();
        if (status !== undefined) {
            const normalizedStatus = normalizeAppointmentStatus(status);
            if (!normalizedStatus) return res.status(400).json({ message: "Invalid appointment status" });
            data.status = normalizedStatus as any;
        }
        if (paymentMethod !== undefined) {
            const normalizedMethod = normalizePaymentMethod(paymentMethod);
            data.paymentMethod = normalizedMethod ? normalizedMethod as any : null;
        }
        if (date !== undefined) {
            const parsedDate = parseDateOnly(date);
            if (!parsedDate) return res.status(400).json({ message: "Invalid date" });
            data.date = parsedDate;
        }
        if (start_time !== undefined) {
            const parsedStart = parseTimeOnly(start_time);
            if (!parsedStart) return res.status(400).json({ message: "Invalid start time" });
            data.start_time = parsedStart;
            if (end_time === undefined) data.end_time = getEndTime(parsedStart);
        }
        if (end_time !== undefined) {
            const parsedEnd = parseTimeOnly(end_time);
            if (!parsedEnd) return res.status(400).json({ message: "Invalid end time" });
            data.end_time = parsedEnd;
        }

        const updatedAppointment = await prisma.appointment.update({
            where: { id: appointmentId },
            data,
            include: appointmentInclude,
        });

        return res.status(200).json(updatedAppointment);
    } catch (error: any) {
        if (error.code === "P2025") return res.status(404).json({ message: "Appointment not found" });
        return res.status(500).json({ message: "Server error while updating appointment", error });
    }
};

/**
 * @swagger
 * /api/appointments/{id}:
 *   delete:
 *     summary: Delete an appointment
 *     tags: [Appointments]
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
 *         description: Appointment deleted.
 *       "400":
 *         description: Missing or invalid ID.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: Role not authorized.
 *       "500":
 *         description: Internal server error.
 */
export const deleteAppointment = async (req: Request, res: Response) => {
    try {
        const appointmentId = Number(req.params.id);
        if (!appointmentId || isNaN(appointmentId)) {
            return res.status(400).json({ message: "Missing or invalid appointment id" });
        }

        await prisma.appointment.delete({
            where: { id: appointmentId },
        });

        return res.status(200).json({ message: "appointment removed from the database" });
    } catch (error) {
        return res.status(500).json({ message: "server error while delete appointment", error });
    }
};