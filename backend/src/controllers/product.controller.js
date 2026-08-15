import mongoose from "mongoose";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";
import Product from "../models/Product.js";

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function canSeeHidden(req) {
  return req.user?.role === "admin" && req.query.includeHidden === "true";
}

// Mirrors error.middleware.js's Mongoose-error handling, but for use inside
// a loop where each row's failure shouldn't abort the whole batch.
function friendlyMongooseError(err) {
  if (err.name === "ValidationError") {
    return Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];
    return field ? `${field} "${err.keyValue[field]}" already exists` : "Duplicate value";
  }
  return err.message || "Failed to create product";
}

// GET /api/products?category=&condition=&gender=&search=&featured=&includeHidden=
export const listProducts = asyncHandler(async (req, res) => {
  const { category, condition, gender, search, featured } = req.query;
  const filter = {};

  if (category && category !== "All") filter.category = category;
  if (condition) filter.condition = condition;
  if (gender) filter.gender = gender;
  if (featured !== undefined) filter.featured = featured === "true";
  if (search) filter.$text = { $search: search };
  if (!canSeeHidden(req)) filter.isVisible = true;

  const products = await Product.find(filter).sort({ createdAt: -1 });
  sendSuccess(res, products, "OK");
});

// GET /api/products/:slug — accepts either a slug or a Mongo _id, so cart/order
// items (which only carry the id) and storefront links (which use the slug)
// can both resolve a product through the same endpoint.
export const getProduct = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const query = mongoose.isValidObjectId(slug) ? { _id: slug } : { slug };

  const product = await Product.findOne(query);
  if (!product || (!product.isVisible && !canSeeHidden(req))) {
    res.status(404);
    throw new Error("Product not found");
  }
  sendSuccess(res, product, "OK");
});

// POST /api/products
export const createProduct = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  if (!body.slug && body.name) body.slug = slugify(body.name);

  const product = await Product.create(body);
  sendSuccess(res, product, "Product created", 201);
});

// POST /api/products/bulk — import from the admin's spreadsheet upload.
// Each row is created independently so one bad row doesn't sink the batch;
// the response reports exactly which rows landed and which didn't (and why).
export const bulkCreateProducts = asyncHandler(async (req, res) => {
  const { products } = req.body;
  if (!Array.isArray(products) || products.length === 0) {
    res.status(400);
    throw new Error("No products provided");
  }
  if (products.length > 500) {
    res.status(400);
    throw new Error("Import is limited to 500 products at a time");
  }

  const created = [];
  const failed = [];

  for (let i = 0; i < products.length; i++) {
    const body = { ...products[i] };
    if (!body.slug && body.name) body.slug = slugify(body.name);

    try {
      const product = await Product.create(body);
      created.push(product);
    } catch (err) {
      failed.push({ row: i + 1, name: body.name || "(unnamed)", error: friendlyMongooseError(err) });
    }
  }

  sendSuccess(
    res,
    { created, failed },
    `Imported ${created.length} of ${products.length} products`,
    created.length > 0 ? 201 : 400,
  );
});

// PUT /api/products/:id
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }
  sendSuccess(res, product, "Product updated");
});

// DELETE /api/products/:id
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }
  sendSuccess(res, null, "Product deleted");
});
