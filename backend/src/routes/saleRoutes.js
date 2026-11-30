
import express from "express";
import { protect } from "../middleware/authMiddleware.js";

import {
  createSale,
  getSales
} from "../controllers/saleController.js";

const router = express.Router();

router.use(protect);

router.get("/", getSales);
router.post("/", createSale);

export default router;
