import { Router } from "express";
import { addInvoice, getInvoices, getInvoicebyId, getInvoiceByAppId, addPayment, getPayments, getInvoicesByDate, updateInvoice, deleteInvoice } from "../controllers/invoicesPaymentController";
import { authenticateToken } from "../middleware/auth";
import { authorizeRole } from "../middleware/authorize";

const router = Router();

//CREATE
router.post("/invoices", authenticateToken, authorizeRole(["ADMIN"]), addInvoice);
router.post("/payments", authenticateToken, authorizeRole(["ADMIN"]), addPayment);

//READ
router.get("/invoices", authenticateToken, authorizeRole(["ADMIN"]), getInvoices);
router.get("/invoices/date/:date", authenticateToken, authorizeRole(["ADMIN"]), getInvoicesByDate);
router.get("/invoices/appointment/:appId", authenticateToken, authorizeRole(["ADMIN"]), getInvoiceByAppId);
router.get("/invoices/:id", authenticateToken, authorizeRole(["ADMIN"]), getInvoicebyId);
router.get("/payments", authenticateToken, authorizeRole(["ADMIN"]), getPayments);

//UPDATE
router.put("/invoices/:id", authenticateToken, authorizeRole(["ADMIN"]), updateInvoice);

//DELETE
router.delete("/invoices/:id", authenticateToken, authorizeRole(["ADMIN"]), deleteInvoice);

export default router;
