import { Request, Response } from "express";
import prisma from "../config/prismaClient";
import { hashPassword } from "../utils/bcryptUtils";
import { isDoctorSpecialization, normalizeSpecialization } from "../utils/userSpecialization";

/**
 * @swagger
 * /api/users:
 *   post:
 *     summary: Create a user
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password, role, phoneNumber]
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 format: password
 *               role:
 *                 type: string
 *                 enum: [ADMIN, EMPLOYEE]
 *               phoneNumber:
 *                 type: string
 *               specialization:
 *                 type: string
 *     responses:
 *       "201":
 *         description: User created; the password is hashed before storage.
 *       "400":
 *         description: Missing required fields.
 *       "409":
 *         description: Email or phone number already exists.
 *       "500":
 *         description: Internal server error.
 */
export const addUser = async (req: Request, res: Response) => {
    try {
        const { name, email, password, role, phoneNumber, specialization } = req.body;
        if (!name || !email || !password || !role || !phoneNumber)
            return res.status(400).json({ message: "name, email, password, role, phoneNumber are required" });

        const hashedPassword = await hashPassword(password);
        const normalizedSpecialization = normalizeSpecialization(specialization);

        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role,
                phoneNumber,
                specialization: normalizedSpecialization,
                doctor: isDoctorSpecialization(normalizedSpecialization)
                    ? {
                        create: {
                            specialization: normalizedSpecialization,
                            phoneNumber,
                            email,
                        },
                    }
                    : undefined,
            },
            include: {
                doctor: true,
            },
        });

        return res.status(201).json(user);
    } catch (error: any) {
        if (error?.code === "P2002") {
            const fields = Array.isArray(error.meta?.target) ? error.meta.target.join(", ") : "email or phoneNumber";
            return res.status(409).json({ message: `A user with this ${fields} already exists` });
        }

        return res.status(500).json({ message: "error while adding new user in the system" });
    }
}

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Get all users
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       "200":
 *         description: Users including patient, doctor, and created appointment relations.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: Administrator role required.
 *       "500":
 *         description: Internal server error.
 */
export const getUsers = async (req: Request, res: Response) => {
    try {
        const users = await prisma.user.findMany({
            include: {
                patient: true,
                doctor: true,
                createdAppointments: true,
            },
        });

        return res.status(200).json(users);
    } catch (error) {
        return res.status(500).json({ message: "server error while getting users" });
    }
}


/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Get a user by ID
 *     tags: [Users]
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
 *         description: User with patient, doctor, and created appointment relations; null if not found.
 *       "400":
 *         description: Missing or invalid user ID.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: Administrator role required.
 *       "500":
 *         description: Internal server error.
 */
export const filterById = async (req: Request, res: Response) => {
    try {
        const id = req.params.id ?? req.body.id;
        const userId = Number(id);

        if (!userId || isNaN(userId))
            return res.status(400).json({ message: "id is null or not valid" });

        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: {
                patient: true,
                doctor: true,
                createdAppointments: true,
            },
        });

        return res.status(200).json(user);
    } catch (error) {
        return res.status(500).json({ message: "server error while retrieving user by id" });
    }
}

/**
 * @swagger
 * /api/users/{id}:
 *   put:
 *     summary: Update a user
 *     tags: [Users]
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
 *               email:
 *                 type: string
 *                 format: email
 *               phoneNumber:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [ADMIN, EMPLOYEE]
 *               specialization:
 *                 type: string
 *     responses:
 *       "200":
 *         description: User updated.
 *       "400":
 *         description: Invalid user ID.
 *       "401":
 *         description: Missing or invalid bearer token.
 *       "403":
 *         description: Administrator role required.
 *       "404":
 *         description: User not found.
 *       "409":
 *         description: Email or phone number already exists.
 *       "500":
 *         description: Internal server error.
 */
export const updateUser = async (req: Request, res: Response) => {
    try {
        const userId = Number(req.params.id);
        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(400).json({ message: "A valid user id is required" });
        }

        const { name, email, phoneNumber, role, specialization } = req.body;
        const data: Record<string, unknown> = {};
        if (name !== undefined) data.name = String(name).trim();
        if (email !== undefined) data.email = String(email).trim();
        if (phoneNumber !== undefined) data.phoneNumber = String(phoneNumber).trim();
        if (role !== undefined) data.role = role;
        if (specialization !== undefined) data.specialization = normalizeSpecialization(specialization);

        const user = await prisma.user.update({
            where: { id: userId },
            data,
            include: { doctor: true },
        });

        return res.status(200).json(user);
    } catch (error: any) {
        if (error?.code === "P2025") return res.status(404).json({ message: "User not found" });
        if (error?.code === "P2002") return res.status(409).json({ message: "Email or phone number already exists" });
        return res.status(500).json({ message: "Error while updating user" });
    }
}

/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     summary: Delete a user
 *     description: Unlinks an associated patient profile. Deletion is blocked when the user created appointments or has clinical records linked to a doctor profile.
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *     responses:
 *       "200":
 *         description: User deleted.
 *       "400":
 *         description: Missing or invalid user ID.
 *       "404":
 *         description: User not found.
 *       "409":
 *         description: Related records prevent deletion.
 *       "500":
 *         description: Internal server error.
 */
export const deleteUser = async (req: Request, res: Response) => {
    try {
        const id = req.params.id ?? req.body.id;
        const userId = Number(id);
        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(400).json({ message: "Missing or invalid userId" });
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { id: true, name: true },
        });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const [createdAppointments, doctorDetails] = await Promise.all([
            prisma.appointment.count({ where: { createdById: userId } }),
            prisma.details.count({ where: { doctor: { userId } } }),
        ]);
        const restrictions = [
            createdAppointments > 0 && `${createdAppointments} appointment(s) created by this user`,
            doctorDetails > 0 && `${doctorDetails} clinical record(s) linked to this user's doctor profile`,
        ].filter(Boolean);

        if (restrictions.length > 0) {
            return res.status(409).json({
                message: `Cannot delete ${user.name}: ${restrictions.join("; ")}. Related records must be preserved.`,
            });
        }

        await prisma.$transaction([
            prisma.patient.updateMany({ where: { userId }, data: { userId: null } }),
            prisma.user.delete({ where: { id: userId } }),
        ]);
        return res.status(200).json({ message: "user removed from the system" });
    } catch (error: any) {
        if (error?.code === "P2025") {
            return res.status(404).json({ message: "User not found" });
        }
        if (error?.code === "P2003") {
            return res.status(409).json({ message: "Cannot delete this user because related records still exist" });
        }
        if (error?.code === "P2014") {
            return res.status(409).json({ message: "Cannot delete this user because related records still exist" });
        }
        return res.status(500).json({ message: "server error while removing user" });
    }
}
