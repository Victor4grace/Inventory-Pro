
import mongoose from "mongoose";
import Product from "../models/Product.js";

// Get the shared shop ID for the logged-in user
function getShopId(req) {
  return req.user.shopId || req.user.userId;
}

function validateProduct(body) {
  const { name, sku, category, price, quantity } = body;

  if (
    typeof name !== "string" || !name.trim() ||
    typeof sku !== "string" || !sku.trim() ||
    typeof category !== "string" || !category.trim() ||
    typeof price !== "number" || !Number.isFinite(price) || price < 0 ||
    typeof quantity !== "number" ||
    !Number.isSafeInteger(quantity) || quantity < 0
  ) {
    return null;
  }

  return {
    name: name.trim(),
    sku: sku.trim().toUpperCase(),
    category: category.trim(),
    price,
    quantity
  };
}

// GET ALL PRODUCTS
export async function getProducts(req, res) {
  try {
    const products = await Product.find({
      shopId: getShopId(req)
    }).sort({ createdAt: -1 });

    return res.json(products);
  } catch (error) {
    console.error("Fetch products error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch products."
    });
  }
}

// ADD PRODUCT
export async function addProduct(req, res) {
  try {
    const data = validateProduct(req.body);

    if (!data) {
      return res.status(400).json({
        message: "Enter valid product details."
      });
    }

    const product = await Product.create({
      ...data,
      shopId: getShopId(req)
    });

    return res.status(201).json(product);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "A product with this SKU already exists."
      });
    }

    console.error("Add product error:", error.message);

    return res.status(500).json({
      message: "Unable to add product."
    });
  }
}

// UPDATE PRODUCT
export async function updateProduct(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid product ID."
      });
    }

    const data = validateProduct(req.body);

    if (!data) {
      return res.status(400).json({
        message: "Enter valid product details."
      });
    }

    const product = await Product.findOneAndUpdate(
      {
        _id: req.params.id,
        shopId: getShopId(req)
      },
      { $set: data },
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found."
      });
    }

    return res.json(product);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "A product with this SKU already exists."
      });
    }

    console.error("Update product error:", error.message);

    return res.status(500).json({
      message: "Unable to update product."
    });
  }
}

// DELETE PRODUCT
export async function deleteProduct(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid product ID."
      });
    }

    const product = await Product.findOneAndDelete({
      _id: req.params.id,
      shopId: getShopId(req)
    });

    if (!product) {
      return res.status(404).json({
        message: "Product not found."
      });
    }

    return res.json({
      message: "Product deleted successfully."
    });
  } catch (error) {
    console.error("Delete product error:", error.message);

    return res.status(500).json({
      message: "Unable to delete product."
    });
  }
}
