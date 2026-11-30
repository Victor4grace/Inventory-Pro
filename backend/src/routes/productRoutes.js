
import express from "express";

import { protect } from "../middleware/authMiddleware.js";

import {
  getProducts,
  addProduct,
  updateProduct,
  deleteProduct
} from "../controllers/productController.js";

const router = express.Router();

router.use(protect);

router.get("/", getProducts);
router.post("/", addProduct);
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);

export default router;
