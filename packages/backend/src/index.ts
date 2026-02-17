import Fastify from "fastify";
import cors from "@fastify/cors";
import { loadEnv } from "./config/env.js";
import { connectDb } from "./config/db.js";
import authPlugin from "./plugins/auth.plugin.js";
import { authRoutes } from "./routes/auth.routes.js";
import { sitesRoutes } from "./routes/sites.routes.js";
import { pagesRoutes } from "./routes/pages.routes.js";
import { templatesRoutes } from "./routes/templates.routes.js";
import { aiRoutes } from "./routes/ai.routes.js";
import { assetsRoutes } from "./routes/assets.routes.js";

const env = loadEnv();

const app = Fastify({ logger: true });

async function start() {
  await app.register(cors, { origin: true });
  await app.register(authPlugin, { secret: env.JWT_SECRET });

  await app.register(authRoutes);
  await app.register(sitesRoutes);
  await app.register(pagesRoutes);
  await app.register(templatesRoutes);
  await app.register(aiRoutes);
  await app.register(assetsRoutes);

  await connectDb(env.MONGODB_URI);

  await app.listen({ port: env.PORT, host: "0.0.0.0" });
  console.log(`Server listening on port ${env.PORT}`);
}

start().catch((err) => {
  app.log.error(err);
  process.exit(1);
});

export { app };
