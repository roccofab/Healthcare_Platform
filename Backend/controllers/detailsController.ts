import { Request, Response } from "express";
import prisma from "../config/prismaClient";

/**
 * @swagger
 * /api/details:
 *   post:
 *     summary: Create an appointment detail
 *     description: This handler is not currently mounted in App.ts.
 *     x-route-status: not-mounted
 *     tags: [Details]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [appointmentId, doctorId, type, content]
 *             properties:
 *               appointmentId:
 *                 type: integer
 *                 example: 12
 *               doctorId:
 *                 type: integer
 *                 example: 3
 *               type:
 *                 type: string
 *                 enum: [DIAGNOSIS, THERAPY, REPORT]
 *               content:
 *                 type: string
 *     responses:
 *       "201":
 *         description: Detail created, including its version number.
 *       "400":
 *         description: Missing or invalid required fields.
 *       "404":
 *         description: Appointment or doctor not found.
 *       "500":
 *         description: Internal server error.
 */
export const addDetail = async (req: Request, res: Response) => {
    try {
        const { appointmentId, type, content, doctorId } = req.body;
        const parsedAppointmentId = Number(appointmentId);
        const parsedDoctorId = Number(doctorId);

        if (
            !parsedAppointmentId ||
            isNaN(parsedAppointmentId) ||
            !parsedDoctorId ||
            isNaN(parsedDoctorId) ||
            !type ||
            !content
        ) {
            return res.status(400).json({ message: "appointmentId, doctorId, type and content are required" });
        }

        const appointment = await prisma.appointment.findUnique({
            where: { id: parsedAppointmentId },
        });

        if (!appointment) {
            return res.status(404).json({ message: "Appointment not found" });
        }

        const doctor = await prisma.doctor.findUnique({
            where: { id: parsedDoctorId },
        });

        if (!doctor) {
            return res.status(404).json({ message: "Doctor not found" });
        }

        const lastVersion = await prisma.details.count({
            where: { appointmentId: parsedAppointmentId },
        });

        const detail = await prisma.details.create({
            data: {
                appointment: { connect: { id: parsedAppointmentId } },
                doctor: { connect: { id: parsedDoctorId } },
                type,
                content,
                version: lastVersion + 1,
            },
        });

        return res.status(201).json(detail);
    } catch (error) {
        return res.status(500).json({ message: "Server error while adding detail" });
    }
};

/**
 * @swagger
 * /api/details:
 *   get:
 *     summary: Get appointment details
 *     description: This handler is not currently mounted in App.ts.
 *     x-route-status: not-mounted
 *     tags: [Details]
 *     responses:
 *       "200":
 *         description: Details with appointment, patient, and doctor data, newest first.
 *       "500":
 *         description: Internal server error.
 */
export const getDetails = async (req: Request, res: Response) => {
    try {
        const details = await prisma.details.findMany({
            include: {
                appointment: {
                    include: {
                        patient: true,
                        doctor: true,
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        return res.status(200).json(details);
    } catch (error) {
        return res.status(500).json({ message: "server error while getting details" });
    }
};