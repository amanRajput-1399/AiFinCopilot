import express from "express";
import multer from "multer";
import { 
  getExpenses, 
  addExpense, 
  deleteExpense, 
  scanReceipt,
  parseVoiceExpense, // 🎤 Added Voice Controller Import
  getAIOptimizations, 
  getAIDebtStrategy,
  chatWithAI 
} from "../controllers/expenseController.js";
import { protect, requirePro } from "../midllewares/auth.js";

// Multer memory storage configuration for file buffers
const upload = multer({ storage: multer.memoryStorage() });

const router = express.Router();

// Expense CRUD Routes (Allowed for Starter / Free users)
router.get("/", protect, getExpenses);
router.post("/", protect, addExpense);
router.delete("/:id", protect, deleteExpense);

// 🎤 VOICE AI LOGGER ROUTE (Pro Feature)
router.post("/parse-voice", protect, requirePro, parseVoiceExpense);

// 📸 OCR RECEIPT SCANNER ROUTE
router.post("/scan-receipt", protect, requirePro, upload.single("receipt"), scanReceipt);

// 🔒 PRO ONLY ROUTES (Locked with requirePro)
router.post("/ai-suggestions", protect, requirePro, getAIOptimizations); // For Analytics Page Expense Optimization
router.post("/ai-optimization", protect, requirePro, getAIOptimizations); // Backward Compatibility
router.post("/debt-strategy", protect, requirePro, getAIDebtStrategy);    // For AI Automated Debt Strategy Engine
router.post("/chat", protect, requirePro, chatWithAI);                      // Ask FinAI Chat

export default router;