
import mongoose from "mongoose";
import Product from "../models/Product.js";
import Sale from "../models/Sale.js";

export async function createSale(req, res) {
  const { items, paymentMethod } = req.body;

  if (!["cash", "transfer", "card"].includes(paymentMethod)) {
    return res.status(400).json({
      message: "Select a valid payment method."
    });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      message: "Your cart is empty."
    });
  }

  const seen = new Set();

  for (const item of items) {
    if (
      !mongoose.isValidObjectId(item.productId) ||
      !Number.isSafeInteger(item.quantity) ||
      item.quantity < 1 ||
      seen.has(String(item.productId))
    ) {
      return res.status(400).json({
        message: "Invalid cart. Check product IDs and quantities."
      });
    }

    seen.add(String(item.productId));
  }

  const session = await mongoose.startSession();

  try {
    let completedSale;

    await session.withTransaction(async function () {
      const saleItems = [];
      let totalCents = 0;

      for (const item of items) {
        const product = await Product.findOneAndUpdate(
          {
            _id: item.productId,
            shopId: req.user.userId,
            quantity: { $gte: item.quantity }
          },
          { $inc: { quantity: -item.quantity } },
          { new: false, session }
        );

        if (!product) {
          const error = new Error(
            "A product is unavailable or has insufficient stock. Refresh your cart."
          );
          error.status = 409;
          throw error;
        }

        const priceCents = Math.round(product.price * 100);
        const subtotalCents = priceCents * item.quantity;

        if (!Number.isSafeInteger(subtotalCents)) {
          const error = new Error("Sale amount is too large.");
          error.status = 400;
          throw error;
        }

        totalCents += subtotalCents;

        saleItems.push({
          product: product._id,
          name: product.name,
          sku: product.sku,
          quantity: item.quantity,
          price: priceCents / 100,
          subtotal: subtotalCents / 100
        });
      }

      if (!Number.isSafeInteger(totalCents)) {
        const error = new Error("Sale amount is too large.");
        error.status = 400;
        throw error;
      }

      const created = await Sale.create(
        [{
          shopId: req.user.userId,
          items: saleItems,
          total: totalCents / 100,
          paymentMethod
        }],
        { session }
      );

      completedSale = created[0];
    });

    return res.status(201).json({
      message: "Sale completed successfully.",
      sale: completedSale
    });
  } catch (error) {
    console.error("Sale error:", error.message);

    return res.status(error.status || 500).json({
      message: error.status
        ? error.message
        : "Unable to complete sale. Please check sales history before retrying."
    });
  } finally {
    await session.endSession();
  }
}

export async function getSales(req, res) {
  try {
    const sales = await Sale.find({
      shopId: req.user.userId
    }).sort({ createdAt: -1 });

    return res.json(sales);
  } catch {
    return res.status(500).json({
      message: "Unable to fetch sales."
    });
  }
}
