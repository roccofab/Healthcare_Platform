import { Request, Response } from "express";
import prisma from "../config/prismaClient";
import { normalizeSpecialization } from "../utils/userSpecialization";
import { hashPassword } from "../utils/bcryptUtils";

/**
 * @swagger
 * /api/doctors:
 *   post:
 *     summary: Create a doctor profile
 *     description: Link an existing user by userId or create a user with the supplied contact details.
 *     tags: [Doctors]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: integer
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               phoneNumber:
 *                 type: string
 *               password:
 *                 type: string
 *                 writeOnly: true
 *               role:
 *                 type: string
 *                 enum: [ADMIN, EMPLOYEE]
 *               specialization:
 *                 type: string
 *     responses:
 *       "201":
 *         description: Doctor profile created.
 *       "400":
 *         description: Required contact fields are missing.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: Administrator role required.
 *       "404":
 *         description: User not found.
 *       "409":
 *         description: User is already linked to a doctor.
 *       "500":
 *         description: Internal server error.
 */
export const addDoctor = async (req: Request, res: Response) => {
    try {
        const { specialization, userId, name, password, role, phoneNumber, email } = req.body;
        const parsedUserId = Number(userId);

        if ((!parsedUserId || isNaN(parsedUserId)) && (!name || !email || !phoneNumber)) {
            return res.status(400).json({ message: "name, email and phoneNumber are required" });
        }

        let user = parsedUserId && !isNaN(parsedUserId)
            ? await prisma.user.findUnique({ where: { id: parsedUserId }, include: { doctor: true } })
            : await prisma.user.findFirst({
                where: { OR: [{ email }, { phoneNumber }] },
                include: { doctor: true },
            });

        if (!user && name && email && phoneNumber) {
            user = await prisma.user.create({
                data: {
                    name: String(name).trim(),
                    email: String(email).trim(),
                    phoneNumber: String(phoneNumber).trim(),
                    password: await hashPassword(password || "Password123!"),
                    role: role || "EMPLOYEE",
                    specialization: normalizeSpecialization(specialization),
                },
                include: { doctor: true },
            });
        }

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (user.doctor) {
            return res.status(409).json({ message: "User is already linked to a doctor" });
        }

        const resolvedUserId = user.id;
        const normalizedSpecialization = normalizeSpecialization(specialization ?? user.specialization);

        const doctor = await prisma.$transaction(async (tx) => {
            await tx.user.update({
                where: { id: resolvedUserId },
                data: { specialization: normalizedSpecialization },
            });

            return tx.doctor.create({
                data: {
                    specialization: normalizedSpecialization,
                    phoneNumber: phoneNumber ?? user.phoneNumber,
                    email: email ?? user.email,
                    user: { connect: { id: resolvedUserId } },
                },
                include: { user: true },
            });
        });

        return res.status(201).json(doctor);
    } catch (error) {
        return res.status(500).json({ message: "server error response while adding new doctor in the database" });
    }
};

/**
 * @swagger
 * /api/doctors/{id}:
 *   delete:
 *     summary: Delete a doctor profile
 *     tags: [Doctors]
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
 *         description: Doctor profile deleted.
 *       "400":
 *         description: Missing or invalid doctor ID.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: Administrator role required.
 *       "500":
 *         description: Internal server error, including deletion blocked by related records.
 */
export const deleteDoctor = async (req: Request, res: Response) => {
    try {
        const id = req.params.id ?? req.body.id;
        const doctorId = Number(id);

        if (!doctorId || isNaN(doctorId)) {
            return res.status(400).json({ message: "Missing or invalid doctorId" });
        }

        await prisma.doctor.delete({
            where: { id: doctorId },
        });

        return res.status(200).json({ message: "Doctor removed from the database" });
    } catch (error) {
        return res.status(500).json({ message: "server error response while removing doctor" });
    }
};

/**
 * @swagger
 * /api/doctors/names:
 *   get:
 *     summary: Get doctor names
 *     description: This handler is not currently registered in doctorRoutes.ts.
 *     x-route-status: not-registered
 *     tags: [Doctors]
 *     responses:
 *       "200":
 *         description: Object containing a names array.
 *       "500":
 *         description: Internal server error.
 */
export const getDoctorsName = async (req: Request, res: Response) => {
    try {
        const doctors = await prisma.doctor.findMany({
            include: {
                user: true
            }
        });
        const doctorNames = doctors.map(doctor => doctor.user.name);
        return res.status(200).json({ names: doctorNames });
    } catch (error) {
        return res.status(500).json({ message: "server error response while fetching doctor names" });
    }
}

/**
 * @swagger
 * /api/doctors:
 *   get:
 *     summary: Get all doctors
 *     tags: [Doctors]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       "200":
 *         description: Doctors with user details and appointment counts.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: ADMIN or EMPLOYEE role required.
 *       "500":
 *         description: Internal server error.
 */
export const getDoctors = async (req: Request, res: Response) => {
    try {
        const doctors = await prisma.doctor.findMany({
            include: {
                user: true,
                _count: {
                    select: {
                        appointments: true,
                    },
                },
            }
        });

        const doctorData = doctors.map((doctor) => ({
            id: doctor.id,
            userId: doctor.userId,
            specialization: doctor.user.specialization ?? doctor.specialization,
            name: doctor.user.name,
            email: doctor.user.email,
            phoneNumber: doctor.user.phoneNumber,
            _count: doctor._count,
        }));

        return res.status(200).json(doctorData);
    } catch (error) {
        return res.status(500).json({ message: "server error response while fetching doctors" });
    }
}
