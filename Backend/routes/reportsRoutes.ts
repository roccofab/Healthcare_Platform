import { Router } from "express";
import {
    countAllAppointments,
    countCanceledAppointments,
    countCompletedAppointments,
    countDailyAppointments,
    countMonthlyAppointments,
    countYearlyAppointments,
    getAppointmentTrends,
    getFinancialReport,
} from "../controllers/reportsControllers";
import { authenticateToken } from "../middleware/auth";
import { authorizeRole } from "../middleware/authorize";

const router = Router();
const allowReports = [authenticateToken, authorizeRole(["ADMIN", "EMPLOYEE"])];

router.get("/appointments/daily", ...allowReports, countDailyAppointments);
router.get("/appointments/monthly", ...allowReports, countMonthlyAppointments);
router.get("/appointments/yearly", ...allowReports, countYearlyAppointments);
router.get("/appointments/all", ...allowReports, countAllAppointments);
router.get("/appointments/canceled", ...allowReports, countCanceledAppointments);
router.get("/appointments/completed", ...allowReports, countCompletedAppointments);
router.get("/appointments/trends", ...allowReports, getAppointmentTrends);
router.get("/financial", ...allowReports, getFinancialReport);

export default router;