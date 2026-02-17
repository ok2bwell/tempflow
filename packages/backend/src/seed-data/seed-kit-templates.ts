import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../../../.env") });

import mongoose from "mongoose";
import { loadEnv } from "../config/env.js";
import { TemplateModel } from "../models/template.model.js";
import { getKitTemplates } from "./kit-templates.js";

const env = loadEnv();

async function seedKitTemplates() {
  await mongoose.connect(env.MONGODB_URI);
  console.log("Connected to MongoDB");

  const templates = getKitTemplates();

  for (const tpl of templates) {
    const existing = await TemplateModel.findOne({
      name: tpl.name,
      type: "kit",
      tenantId: { $exists: false },
    });

    if (existing) {
      existing.schemaJson = tpl.schemaJson;
      existing.industry = tpl.industry;
      existing.description = tpl.description;
      existing.tags = tpl.tags;
      existing.previewColors = tpl.previewColors;
      existing.globalStyles = tpl.globalStyles;
      existing.category = tpl.category;
      await existing.save();
      console.log(`  Updated: ${tpl.name}`);
    } else {
      await TemplateModel.create({
        type: "kit",
        name: tpl.name,
        industry: tpl.industry,
        description: tpl.description,
        category: tpl.category,
        tags: tpl.tags,
        previewColors: tpl.previewColors,
        globalStyles: tpl.globalStyles,
        schemaJson: tpl.schemaJson,
      });
      console.log(`  Created: ${tpl.name}`);
    }
  }

  console.log(`\nSeeded ${templates.length} kit templates.`);
  await mongoose.disconnect();
}

seedKitTemplates().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
