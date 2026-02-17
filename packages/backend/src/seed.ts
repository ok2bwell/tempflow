import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";

// Load .env from project root
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { loadEnv } from "./config/env.js";
import { TenantModel } from "./models/tenant.model.js";
import { UserModel } from "./models/user.model.js";
import { SiteModel } from "./models/site.model.js";
import { PageModel } from "./models/page.model.js";
import { keystoneTemplate } from "./seed-data/keystone-template.js";

const env = loadEnv();

async function seed() {
  await mongoose.connect(env.MONGODB_URI);
  console.log("Connected to MongoDB");

  // Clear existing data
  await TenantModel.deleteMany({});
  await UserModel.deleteMany({});
  await SiteModel.deleteMany({});
  await PageModel.deleteMany({});

  // Create tenant
  const tenant = await TenantModel.create({ name: "Tempflow Demo" });
  console.log("Created tenant:", tenant._id);

  // Create admin user
  const passwordHash = await bcrypt.hash("admin123", 10);
  const admin = await UserModel.create({
    tenantId: tenant._id,
    email: "admin@tempflow.io",
    passwordHash,
    name: "Admin",
    role: "owner",
  });
  console.log("Created admin user:", admin.email);
  console.log("  Email:    admin@tempflow.io");
  console.log("  Password: admin123");

  // Create site from Keystone template
  const kit = keystoneTemplate;
  const site = await SiteModel.create({
    tenantId: tenant._id,
    name: kit.kitName,
    slug: "keystone-solutions",
    globalStyles: kit.globalStyles,
  });
  console.log("Created site:", site.name);

  // Create pages
  for (const page of kit.pages) {
    await PageModel.create({
      siteId: site._id,
      tenantId: tenant._id,
      title: page.title,
      slug: page.slug,
      schemaJson: page.tree,
    });
    console.log("  Created page:", page.title);
  }

  console.log("\nSeed complete! You can now log in and start editing.");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
