import { Router } from "express";
import {
    createAppointment,
    getAppointments,
    filterByDate,
    filterByDoctorId,
    filterByPatientId,
    deleteAppointment,
    updateAppointment
} from "../controllers/appointmentController";
import { authenticateToken } from "../middleware/auth";
import { authorizeRole } from "../middleware/authorize";

const router = Router();

//CREATE 
router.post("/", authenticateToken, authorizeRole(["ADMIN", "EMPLOYEE"]), createAppointment);

//READ
router.get("/", authenticateToken, authorizeRole(["ADMIN", "EMPLOYEE"]), getAppointments);
router.get("/by-date", authenticateToken, authorizeRole(["ADMIN", "EMPLOYEE"]), filterByDate);
router.get("/by-doctor", authenticateToken, authorizeRole(["ADMIN", "EMPLOYEE"]), filterByDoctorId);
router.get("/by-patient", authenticateToken, authorizeRole(["ADMIN", "EMPLOYEE"]), filterByPatientId);

//DELETE
router.put("/:id", authenticateToken, authorizeRole(["ADMIN", "EMPLOYEE"]), updateAppointment);
router.delete("/:id", authenticateToken, authorizeRole(["ADMIN", "EMPLOYEE"]), deleteAppointment);

export default router;