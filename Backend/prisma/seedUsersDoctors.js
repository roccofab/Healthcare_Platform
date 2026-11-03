require("dotenv/config");

const bcrypt = require("bcrypt");
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");

const prisma = new PrismaClient({
    adapter: new PrismaPg({
        connectionString: process.env.DATABASE_URL,
    }),
});

const isDoctorSpecialization = (specialization) => /\bdoctor\b/i.test(specialization);

const users = [
    {
        name: "Admin Clinic",
        email: "admin@clinic.test",
        phoneNumber: "+390600000001",
        password: "Password123!",
        role: "ADMIN",
        specialization: "Basic Doctor",
    },
    {
        name: "Giulia Conti",
        email: "giulia.conti@test.com",
        phoneNumber: "+390600000002",
        password: "password123",
        role: "EMPLOYEE",
        specialization: "Employee Administrative",
    },
    {
        name: "Marco Ferri",
        email: "marco.ferri@test.com",
        phoneNumber: "+390600000003",
        password: "password123",
        role: "EMPLOYEE",
        specialization: "Support Technician",
    },
    {
        name: "Laura Greco",
        email: "laura.greco@test.com",
        phoneNumber: "+390600000004",
        password: "password123",
        role: "EMPLOYEE",
        specialization: "Doctor Surgeon",
    },
];

const main = async () => {
    const result = await prisma.$transaction(async (tx) => {
        await tx.payment.deleteMany();
        await tx.invoices.deleteMany();
        await tx.details.deleteMany();
        await tx.appointment.deleteMany();
        await tx.doctor.deleteMany();
        await tx.patient.updateMany({
            where: {
                userId: {
                    not: null,
                },
            },
            data: {
                userId: null,
            },
        });
        await tx.user.deleteMany();

        const createdUsers = [];

        for (const user of users) {
            const { password, ...userData } = user;
            const hashedPassword = await bcrypt.hash(password, 10);

            createdUsers.push(
                await tx.user.create({
                    data: {
                        ...userData,
                        password: hashedPassword,
                        doctor: isDoctorSpecialization(userData.specialization)
                            ? {
                                create: {
                                    specialization: userData.specialization,
                                    phoneNumber: userData.phoneNumber,
                                    email: userData.email,
                                },
                            }
                            : undefined,
                    },
                    include: {
                        doctor: true,
                    },
                }),
            );
        }

        const doctors = await tx.doctor.findMany({
            include: {
                user: true,
            },
            orderBy: {
                id: "asc",
            },
        });

        return {
            users: createdUsers.map((user) => ({
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                specialization: user.specialization,
                doctorId: user.doctor?.id ?? null,
            })),
            doctors: doctors.map((doctor) => ({
                id: doctor.id,
                userId: doctor.userId,
                name: doctor.user.name,
                email: doctor.user.email,
                role: doctor.user.role,
                specialization: doctor.user.specialization,
            })),
        };
    });

    console.log(JSON.stringify(result, null, 2));
};

main()
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
