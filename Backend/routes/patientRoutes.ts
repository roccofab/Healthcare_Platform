import { Router } from 'express';
import { addPatient, getPatients, getByFiscalCode, deletePatient, getFiscalCodes, updatePatient } from '../controllers/patientController';
import { authenticateToken } from "../middleware/auth";
import { authorizeRole } from "../middleware/authorize";

const router = Router();

//CREATE
router.post("/", authenticateToken, authorizeRole(["ADMIN", "EMPLOYEE"]), addPatient);

//READ
router.get("/", authenticateToken, authorizeRole(["ADMIN", "EMPLOYEE"]), getPatients);
router.get("/by-fiscal-code", authenticateToken, authorizeRole(["ADMIN", "EMPLOYEE"]), getByFiscalCode);
router.get("/fiscal-codes", authenticateToken, authorizeRole(["ADMIN", "EMPLOYEE"]), getFiscalCodes);

//UPDATE
router.put("/:id", authenticateToken, authorizeRole(["ADMIN", "EMPLOYEE"]), updatePatient);

//DELETE
router.delete("/:id", authenticateToken, authorizeRole(["ADMIN", "EMPLOYEE"]), deletePatient);

export default router;
