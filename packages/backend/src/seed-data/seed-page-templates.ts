import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../../../.env") });

import mongoose from "mongoose";
import { loadEnv } from "../config/env.js";
import { TemplateModel } from "../models/template.model.js";
import { PAGE_TEMPLATES } from "./page-templates.js";

const env = loadEnv();

async function seedPageTemplates() {
  await mongoose.connect(env.MONGODB_URI);
  console.log("Connected to MongoDB");

  for (const tpl of PAGE_TEMPLATES) {
    const existing = await TemplateModel.findOne({
      name: tpl.name,
      type: "page",
      tenantId: { $exists: false },
    });

    if (existing) {
      existing.schemaJson = tpl.schemaJson();
      existing.category = tpl.category;
      await existing.save();
      console.log(`  Updated: ${tpl.name}`);
    } else {
      await TemplateModel.create({
        type: "page",
        name: tpl.name,
        category: tpl.category,
        schemaJson: tpl.schemaJson(),
      });
      console.log(`  Created: ${tpl.name}`);
    }
  }

  console.log(`\nSeeded ${PAGE_TEMPLATES.length} page templates.`);
  await mongoose.disconnect();
}

seedPageTemplates().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
