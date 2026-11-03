/**
 * This file is part of the Prisma Client configuration for the backend of the Healthcare Platform project.
 * It sets up the Prisma Client with a PostgreSQL adapter, allowing for database interactions using Prisma's ORM capabilities.
 * 
 * The Prisma Client is configured to connect to a PostgreSQL database using the connection string specified in the environment variable `DATABASE_URL`. This setup enables the backend to perform CRUD operations on the database through Prisma's API.
 */

import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({
    adapter,
});

export default prisma;