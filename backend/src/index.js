const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
const app = express();

const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 150 * 1024 * 1024 }, // 150MB limit (above 100MB)
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error("Only image files are allowed!"));
  },
});

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(uploadsDir));

// Auth middleware
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: "Missing auth header" });
  const token = authHeader.replace("Bearer ", "");
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ message: "Invalid token" });
  }
}

function requireAdmin(req, res, next) {
  if (req.user?.role !== "ADMIN") return res.status(403).json({ message: "Admin only" });
  next();
}

// Helpers
function computePrice({ basePricePerMeter, meters, variantMultiplier }) {
  const multiplier = variantMultiplier ? Number(variantMultiplier) : 1;
  return Number(basePricePerMeter) * Number(meters) * multiplier;
}

// Auth routes
app.post("/auth/register", async (req, res) => {
  const { email, password, name, role } = req.body;
  if (!email || !password || !name) return res.status(400).json({ message: "Missing fields" });
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ message: "Email already registered" });
  const passwordHash = await bcrypt.hash(password, 10);
  // Always register as CUSTOMER - admin accounts must be created manually
  const user = await prisma.user.create({ data: { email, passwordHash, name, role: "CUSTOMER" } });
  const token = jwt.sign({ id: user.id, role: user.role, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: "7d" });
  res.json({ token, user: { id: user.id, email: user.email, role: user.role, name: user.name } });
});

app.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ message: "Invalid credentials" });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });
  const token = jwt.sign({ id: user.id, role: user.role, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: "7d" });
  res.json({ token, user: { id: user.id, email: user.email, role: user.role, name: user.name } });
});

// Products
app.get("/products", async (req, res) => {
  const products = await prisma.product.findMany({
    include: {
      brand: true,
      variants: true,
      images: {
        orderBy: { displayOrder: "asc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  res.json(products);
});

// Admin: get all brands
app.get("/admin/brands", authenticate, requireAdmin, async (req, res) => {
  const brands = await prisma.brand.findMany({ orderBy: { name: "asc" } });
  res.json(brands);
});

// Admin: upload images (multiple)
app.post("/admin/upload", authenticate, requireAdmin, upload.array("images", 20), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ message: "No image files provided" });
  }
  const imageUrls = req.files.map((file) => ({
    imageUrl: `/uploads/${file.filename}`,
    filename: file.filename,
  }));
  res.json({ images: imageUrls });
});

// Admin: create product
app.post("/admin/products", authenticate, requireAdmin, async (req, res) => {
  const { name, brandId, category, productType, description, basePricePerMeter, stockMeters, imageUrls } = req.body;
  if (!name || !brandId || !category || !description || !basePricePerMeter || stockMeters === undefined || !imageUrls || imageUrls.length === 0) {
    return res.status(400).json({ message: "Missing required fields" });
  }
  
  // Use first image as main imageUrl for backward compatibility
  const mainImageUrl = Array.isArray(imageUrls) ? imageUrls[0] : imageUrls;
  
  const product = await prisma.product.create({
    data: {
      name,
      brandId: Number(brandId),
      category,
      productType: productType || "FABRIC",
      description,
      basePricePerMeter: Number(basePricePerMeter),
      stockMeters: Number(stockMeters),
      imageUrl: mainImageUrl,
      images: {
        create: (Array.isArray(imageUrls) ? imageUrls : [imageUrls]).map((url, index) => ({
          imageUrl: url,
          displayOrder: index,
        })),
      },
    },
    include: { brand: true, variants: true, images: { orderBy: { displayOrder: "asc" } } },
  });
  res.status(201).json(product);
});

// Admin: update stock meters
app.patch("/admin/products/:id/stock", authenticate, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const { stockMeters } = req.body;
  const updated = await prisma.product.update({ where: { id }, data: { stockMeters } });
  res.json(updated);
});

// Admin: update product details and images
app.patch("/admin/products/:id", authenticate, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const { name, description, basePricePerMeter, stockMeters, imagesToDelete, newImageUrls } = req.body;
  
  try {
    // Prepare update data
    const updateData = {};
    if (name) updateData.name = name;
    if (description) updateData.description = description;
    if (basePricePerMeter !== undefined) updateData.basePricePerMeter = Number(basePricePerMeter);
    if (stockMeters !== undefined) updateData.stockMeters = Number(stockMeters);
    
    // Delete images if specified
    if (imagesToDelete && imagesToDelete.length > 0) {
      await prisma.productImage.deleteMany({
        where: { id: { in: imagesToDelete } }
      });
    }
    
    // Add new images if specified
    if (newImageUrls && newImageUrls.length > 0) {
      const existingImages = await prisma.productImage.findMany({ where: { productId: id } });
      const nextDisplayOrder = Math.max(...existingImages.map(img => img.displayOrder), 0) + 1;
      
      for (let i = 0; i < newImageUrls.length; i++) {
        await prisma.productImage.create({
          data: {
            productId: id,
            imageUrl: newImageUrls[i],
            displayOrder: nextDisplayOrder + i
          }
        });
      }
    }
    
    // Update product
    const updated = await prisma.product.update({
      where: { id },
      data: updateData,
      include: { images: { orderBy: { displayOrder: 'asc' } }, brand: true }
    });
    
    res.json(updated);
  } catch (e) {
    console.error('Error updating product:', e);
    res.status(500).json({ message: 'Failed to update product' });
  }
});

// Admin: delete product
app.delete("/admin/products/:id", authenticate, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  await prisma.product.delete({ where: { id } });
  res.status(204).end();
});

// Cart
app.get("/cart", authenticate, async (req, res) => {
  const items = await prisma.cartItem.findMany({
    where: { userId: req.user.id },
    include: { product: { include: { brand: true } }, variant: true },
  });
  res.json(items);
});

app.post("/cart", authenticate, async (req, res) => {
  const { productId, variantId, meters } = req.body;
  const product = await prisma.product.findUnique({ where: { id: productId }, include: { variants: true } });
  if (!product) return res.status(404).json({ message: "Product not found" });
  if (Number(meters) <= 0) return res.status(400).json({ message: "Meters must be > 0" });
  const variant = variantId ? await prisma.productVariant.findUnique({ where: { id: variantId } }) : null;
  const item = await prisma.cartItem.create({
    data: { userId: req.user.id, productId, variantId: variant ? variant.id : null, meters },
    include: { product: { include: { brand: true } }, variant: true },
  });
  res.status(201).json(item);
});

app.patch("/cart/:id", authenticate, async (req, res) => {
  const id = Number(req.params.id);
  const { meters } = req.body;
  if (Number(meters) <= 0) return res.status(400).json({ message: "Meters must be > 0" });
  const updated = await prisma.cartItem.update({
    where: { id },
    data: { meters },
    include: { product: { include: { brand: true } }, variant: true },
  });
  res.json(updated);
});

app.delete("/cart/:id", authenticate, async (req, res) => {
  const id = Number(req.params.id);
  await prisma.cartItem.delete({ where: { id } });
  res.status(204).end();
});

// Wishlist
app.get("/wishlist", authenticate, async (req, res) => {
  const items = await prisma.wishlistItem.findMany({
    where: { userId: req.user.id },
    include: { product: { include: { brand: true } }, variant: true },
  });
  res.json(items);
});

app.post("/wishlist", authenticate, async (req, res) => {
  const { productId, variantId } = req.body;
  const existing = await prisma.wishlistItem.findFirst({ where: { userId: req.user.id, productId, variantId: variantId ?? undefined } });
  if (existing) return res.status(200).json(existing);
  const item = await prisma.wishlistItem.create({
    data: { userId: req.user.id, productId, variantId: variantId ?? null },
    include: { product: { include: { brand: true } }, variant: true },
  });
  res.status(201).json(item);
});

app.delete("/wishlist/:id", authenticate, async (req, res) => {
  const id = Number(req.params.id);
  await prisma.wishlistItem.delete({ where: { id } });
  res.status(204).end();
});

// Orders
app.post("/orders", authenticate, async (req, res) => {
  const cartItems = await prisma.cartItem.findMany({ where: { userId: req.user.id }, include: { product: true, variant: true } });
  if (cartItems.length === 0) return res.status(400).json({ message: "Cart is empty" });

  // Compute totals and reduce stock
  let total = 0;
  for (const item of cartItems) {
    const lineTotal = computePrice({
      basePricePerMeter: item.product.basePricePerMeter,
      meters: item.meters,
      variantMultiplier: item.variant?.multiplier ?? 1,
    });
    total += lineTotal;
  }

  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({ data: { userId: req.user.id, totalAmount: total } });
    for (const item of cartItems) {
      const unitPrice = computePrice({
        basePricePerMeter: item.product.basePricePerMeter,
        meters: 1,
        variantMultiplier: item.variant?.multiplier ?? 1,
      });
      const lineTotal = unitPrice * Number(item.meters);
      await tx.orderItem.create({
        data: {
          orderId: created.id,
          productId: item.productId,
          variantId: item.variantId,
          meters: item.meters,
          unitPrice,
          lineTotal,
        },
      });
      // reduce stock
      await tx.product.update({
        where: { id: item.productId },
        data: { stockMeters: Number(item.product.stockMeters) - Number(item.meters) },
      });
    }
    await tx.cartItem.deleteMany({ where: { userId: req.user.id } });
    return created;
  });

  res.status(201).json(order);
});

app.get("/orders", authenticate, async (req, res) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.user.id },
    include: {
      items: {
        include: {
          product: { include: { brand: true } },
          variant: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  res.json(orders);
});

// Admin: see all orders
app.get("/admin/orders", authenticate, requireAdmin, async (req, res) => {
  const orders = await prisma.order.findMany({
    include: {
      items: {
        include: {
          product: { include: { brand: true } },
          variant: true,
        },
      },
      user: true,
    },
    orderBy: { createdAt: "desc" },
  });
  res.json(orders);
});

// Admin: update order status
app.patch("/admin/orders/:id", authenticate, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body;
  
  const validStatuses = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }
  
  const updated = await prisma.order.update({
    where: { id },
    data: { status },
    include: {
      items: {
        include: {
          product: { include: { brand: true } },
          variant: true,
        },
      },
      user: true,
    },
  });
  res.json(updated);
});


app.get("/health", (req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`API listening on http://localhost:${PORT}`);
});


