import * as dotenv from "dotenv";
import express from "express";
import authRoutes from "./routes/authRoutes";
import patientRoutes from "./routes/patientRoutes";
import doctorRoutes from "./routes/doctorRoutes";
import userRoutes from "./routes/userRoutes";
import appointmentRoutes from "./routes/appointmentRoutes";
import invoicesPaymentRoutes from "./routes/invoices_payments_router";
import reportsRoutes from "./routes/reportsRoutes";
import prisma from "./config/prismaClient";
import fs from "fs";
import path from "path";
import swaggerUi from "swagger-ui-express";


dotenv.config();

const app = express();

app.use(express.json());

const PORT = process.env.PORT || 3000;

app.use("/api/auth", authRoutes);
app.use("/api/patient", patientRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/users", userRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api", invoicesPaymentRoutes);
app.use("/api/reports", reportsRoutes);

// Serve Swagger UI
const swaggerDocument = JSON.parse(
  fs.readFileSync(path.join(__dirname, "swagger.json"), "utf8")
);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

prisma.$connect()
  .then(() => {
    console.log("Database connected (Prisma)");

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Error connection:", error);
  });
