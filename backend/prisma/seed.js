/* eslint-disable no-console */
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  // Brands
  const cottonBrands = [
    "Giza Cotton",
    "Raid and Tailoer",
    "Baruge",
    "Soktas",
    "Villah Ittaliya",
  ];
  const linenBrands = [
    "Aditya Birla",
    "European Linen",
    "Aravind Iris Linen",
  ];

  const createdCottonBrands = await Promise.all(
    cottonBrands.map((name) =>
      prisma.brand.upsert({
        where: { name },
        update: {},
        create: { name, category: "COTTON" },
      })
    )
  );

  const createdLinenBrands = await Promise.all(
    linenBrands.map((name) =>
      prisma.brand.upsert({
        where: { name },
        update: {},
        create: { name, category: "LINEN" },
      })
    )
  );

  // Seed sample products - COTTON
  const cottonSamples = [
    { name: "Premium Giza Cotton", brand: "Giza Cotton", price: 350, stock: 500, imageUrl: "cotton-fabric-1.jpg", productType: "FABRIC" },
    { name: "Soktas Cotton", brand: "Soktas", price: 280, stock: 400, imageUrl: "cotton-fabric-1.jpg", productType: "FABRIC" },
  ];

  for (const p of cottonSamples) {
    const brand = createdCottonBrands.find((b) => b.name === p.brand);
    await prisma.product.upsert({
      where: { id: 0 },
      update: {},
      create: {
        name: p.name,
        brandId: brand.id,
        category: "COTTON",
        productType: p.productType,
        description: `${p.name} shirting fabric`,
        basePricePerMeter: p.price,
        stockMeters: p.stock,
        imageUrl: p.imageUrl,
      },
    });
  }

  // Linen products
  for (const lb of createdLinenBrands) {
    // Base linen product
    const product = await prisma.product.create({
      data: {
        name: `${lb.name} Linen`,
        brandId: lb.id,
        category: "LINEN",
        productType: "FABRIC",
        description: `${lb.name} premium linen fabric`,
        basePricePerMeter: 450,
        stockMeters: 600,
        imageUrl: "linen-fabric-1.jpg",
      },
    });

    // Handmade Linen as a separate product
    await prisma.product.create({
      data: {
        name: `${lb.name} Handmade Linen`,
        brandId: lb.id,
        category: "LINEN",
        productType: "FABRIC",
        description: `${lb.name} handmade linen fabric`,
        basePricePerMeter: 650,
        stockMeters: 200,
        imageUrl: "linen-fabric-1.jpg",
      },
    });

    // Add variants for the linen product
    const linenLeas = [33, 40, 60, 70, 80];
    const whiteLeas = [33, 40, 60, 70, 80, 100, 120];
    
    for (const lea of linenLeas) {
      await prisma.productVariant.create({
        data: {
          productId: product.id,
          label: `Lea ${lea}`,
          multiplier: 1 + lea / 200,
        },
      });
    }
    for (const lea of whiteLeas) {
      await prisma.productVariant.create({
        data: {
          productId: product.id,
          label: `White Lea ${lea}`,
          multiplier: 1.1 + lea / 180,
        },
      });
    }
  }
  const bcrypt = require("bcryptjs");
  const email = "admin@dheen.local";
  const existing = await prisma.user.findUnique({ where: { email } });
  if (!existing) {
    const passwordHash = await bcrypt.hash("admin123", 10);
    await prisma.user.create({ data: { email, passwordHash, role: "ADMIN", name: "Admin" } });
    console.log("Seeded admin:", email, "password: admin123");
  }
  console.log("Seed completed");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });


