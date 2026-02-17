import type { FastifyInstance } from "fastify";
import { SiteModel } from "../models/index.js";

export async function sitesRoutes(fastify: FastifyInstance) {
  fastify.addHook("preHandler", fastify.authenticate);

  fastify.post<{ Body: { name: string; globalStyles?: Record<string, unknown> } }>(
    "/api/sites",
    async (request, reply) => {
      const { tenantId } = request.user;
      const { name, globalStyles } = request.body;
      const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const site = await SiteModel.create({
        tenantId,
        name,
        slug,
        globalStyles: globalStyles ?? {},
      });
      return reply.status(201).send(site);
    },
  );

  fastify.get("/api/sites", async (request) => {
    const { tenantId } = request.user;
    return SiteModel.find({ tenantId }).sort({ updatedAt: -1 });
  });

  fastify.get<{ Params: { siteId: string } }>(
    "/api/sites/:siteId",
    async (request, reply) => {
      const { tenantId } = request.user;
      const site = await SiteModel.findOne({
        _id: request.params.siteId,
        tenantId,
      });
      if (!site) return reply.status(404).send({ error: "Site not found" });
      return site;
    },
  );

  fastify.put<{
    Params: { siteId: string };
    Body: { name?: string; globalStyles?: Record<string, unknown>; headerJson?: unknown[]; footerJson?: unknown[] };
  }>("/api/sites/:siteId", async (request, reply) => {
    const { tenantId } = request.user;
    const site = await SiteModel.findOneAndUpdate(
      { _id: request.params.siteId, tenantId },
      { $set: request.body },
      { new: true },
    );
    if (!site) return reply.status(404).send({ error: "Site not found" });
    return site;
  });
}
