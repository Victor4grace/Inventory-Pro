
import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { createStaff } from "../controllers/staffController.js";

const router = express.Router();

router.use(protect);

router.post("/", (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Only admins can create staff accounts."
    });
  }

  next();
}, createStaff);

export default router;
