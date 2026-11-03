import { Request, Response } from "express";
import prisma from "../config/prismaClient";

/**
 * @swagger
 * /api/patient:
 *   post:
 *     summary: Create a patient
 *     tags: [Patients]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, userId]
 *             properties:
 *               name:
 *                 type: string
 *               userId:
 *                 type: integer
 *               fiscalCode:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               phoneNumber:
 *                 type: string
 *     responses:
 *       "201":
 *         description: Patient created.
 *       "400":
 *         description: Missing or invalid name or user ID.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: ADMIN or EMPLOYEE role required.
 *       "500":
 *         description: Internal server error.
 */
export const addPatient = async (req: Request, res: Response) => {
    try {
        const { name, fiscalCode, email, phoneNumber, userId } = req.body;
        const parsedUserId = Number(userId);

        if (!name || !parsedUserId || isNaN(parsedUserId)) {
            return res.status(400).json({ message: "userId and patient name are required fields" });
        }

        const patient = await prisma.patient.create({
            data: {
                name,
                fiscalCode,
                email,
                phoneNumber,
                user: {
                    connect: { id: parsedUserId }
                }
            }
        });

        return res.status(201).json(patient);
    } catch (error) {
        return res.status(500).json({ message: "server error response while adding new patient" });
    }
};

/**
 * @swagger
 * /api/patient/fiscal-codes:
 *   get:
 *     summary: Get patient fiscal codes
 *     description: Returns the non-null fiscal codes used by patient autocomplete.
 *     tags: [Patients]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       "200":
 *         description: Array of fiscal code strings.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: ADMIN or EMPLOYEE role required.
 *       "500":
 *         description: Internal server error.
 */
export const getFiscalCodes = async (_req: Request, res: Response) => {
    try {
        const patients = await prisma.patient.findMany({
            where: { fiscalCode: { not: null } },
            select: { fiscalCode: true }
        });

        const fiscalCodes = patients.map((p) => p.fiscalCode as string);

        return res.status(200).json(fiscalCodes);
    } catch (error) {
        return res.status(500).json({ message: "server error response while retrieving fiscal codes" });
    }
};

/**
 * @swagger
 * /api/patient/{id}:
 *   put:
 *     summary: Update a patient
 *     tags: [Patients]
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
 *               name:
 *                 type: string
 *               fiscalCode:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               phoneNumber:
 *                 type: string
 *               userId:
 *                 type: integer
 *     responses:
 *       "200":
 *         description: Updated patient including linked user data.
 *       "400":
 *         description: Missing or invalid patient ID.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: ADMIN or EMPLOYEE role required.
 *       "404":
 *         description: Patient or linked user not found.
 *       "500":
 *         description: Internal server error.
 */
export const updatePatient = async (req: Request, res: Response) => {
    try {
        const parsedPatientId = Number(req.params.id);

        if (!parsedPatientId || isNaN(parsedPatientId)) {
            return res.status(400).json({ message: "A valid patient id is required" });
        }

        const { name, fiscalCode, email, phoneNumber, userId } = req.body;
        const data: Record<string, unknown> = {};

        if (name !== undefined) data.name = name;
        if (fiscalCode !== undefined) data.fiscalCode = fiscalCode;
        if (email !== undefined) data.email = email;
        if (phoneNumber !== undefined) data.phoneNumber = phoneNumber;
        if (userId !== undefined) {
            const parsedUserId = Number(userId);
            if (!isNaN(parsedUserId)) {
                data.user = { connect: { id: parsedUserId } };
            }
        }

        const updatedPatient = await prisma.patient.update({
            where: { id: parsedPatientId },
            data,
            include: { user: true }
        });

        return res.status(200).json(updatedPatient);
    } catch (error: any) {
        if (error.code === "P2025") {
            return res.status(404).json({ message: "Patient not found" });
        }
        return res.status(500).json({ message: "server error response while updating patient" });
    }
};

/**
 * @swagger
 * /api/patient:
 *   get:
 *     summary: Get all patients
 *     tags: [Patients]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       "200":
 *         description: Patients including linked user data.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: ADMIN or EMPLOYEE role required.
 *       "500":
 *         description: Internal server error.
 */
export const getPatients = async (_req: Request, res: Response) => {
    try {
        const patients = await prisma.patient.findMany({
            include: {
                user: true
            }
        });

        return res.status(200).json(patients);
    } catch (error) {
        return res.status(500).json({ message: "server error response while retrieving patients" });
    }
};

/**
 * @swagger
 * /api/patient/by-fiscal-code:
 *   get:
 *     summary: Get a patient by fiscal code
 *     tags: [Patients]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: fiscalCode
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       "200":
 *         description: Patient including linked user data.
 *       "400":
 *         description: Missing fiscalCode query parameter.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: ADMIN or EMPLOYEE role required.
 *       "404":
 *         description: Patient not found.
 *       "500":
 *         description: Internal server error.
 */
export const getByFiscalCode = async (req: Request, res: Response) => {
    try {
        const fiscalCode = req.query.fiscalCode as string;

        if (!fiscalCode) {
            return res.status(400).json({ message: "fiscalCode query parameter is required" });
        }

        const patient = await prisma.patient.findUnique({
            where: { fiscalCode },
            include: { user: true }
        });

        if (!patient) {
            return res.status(404).json({ message: "Patient not found" });
        }

        return res.status(200).json(patient);
    } catch (error) {
        return res.status(500).json({ message: "server error response while retrieving patient by fiscal code" });
    }
};

/**
 * @swagger
 * /api/patient/{id}:
 *   delete:
 *     summary: Delete a patient
 *     tags: [Patients]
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
 *         description: Patient deleted, including the deleted patient object.
 *       "400":
 *         description: Missing or invalid patient ID.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: ADMIN or EMPLOYEE role required.
 *       "404":
 *         description: Patient not found.
 *       "500":
 *         description: Internal server error.
 */
export const deletePatient = async (req: Request, res: Response) => {
    try {
        const parsedPatientId = Number(req.params.id);

        if (!parsedPatientId || isNaN(parsedPatientId)) {
            return res.status(400).json({ message: "A valid patient id is required" });
        }

        const deletedPatient = await prisma.patient.delete({
            where: { id: parsedPatientId }
        });

        return res.status(200).json({ message: "Patient deleted successfully", patient: deletedPatient });
    } catch (error: any) {
        if (error.code === "P2025") {
            return res.status(404).json({ message: "Patient not found" });
        }

        return res.status(500).json({ message: "server error response while deleting patient" });
    }
};