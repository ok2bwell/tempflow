import type { FastifyInstance } from "fastify";
import { PageModel, SiteModel } from "../models/index.js";

export async function pagesRoutes(fastify: FastifyInstance) {
  fastify.addHook("preHandler", fastify.authenticate);

  fastify.get<{ Params: { siteId: string } }>(
    "/api/sites/:siteId/pages",
    async (request, reply) => {
      const { tenantId } = request.user;
      const site = await SiteModel.findOne({
        _id: request.params.siteId,
        tenantId,
      });
      if (!site) return reply.status(404).send({ error: "Site not found" });
      return PageModel.find({ siteId: site._id, tenantId }).sort({
        updatedAt: -1,
      });
    },
  );

  fastify.post<{
    Params: { siteId: string };
    Body: { title: string; slug: string; schemaJson?: unknown[] };
  }>("/api/sites/:siteId/pages", async (request, reply) => {
    const { tenantId } = request.user;
    const site = await SiteModel.findOne({
      _id: request.params.siteId,
      tenantId,
    });
    if (!site) return reply.status(404).send({ error: "Site not found" });
    const page = await PageModel.create({
      siteId: site._id,
      tenantId,
      title: request.body.title,
      slug: request.body.slug,
      schemaJson: request.body.schemaJson ?? [],
    });
    return reply.status(201).send(page);
  });

  fastify.get<{ Params: { pageId: string } }>(
    "/api/pages/:pageId",
    async (request, reply) => {
      const { tenantId } = request.user;
      const page = await PageModel.findOne({
        _id: request.params.pageId,
        tenantId,
      });
      if (!page) return reply.status(404).send({ error: "Page not found" });
      return page;
    },
  );

  fastify.put<{
    Params: { pageId: string };
    Body: { title?: string; slug?: string; schemaJson?: unknown[] };
  }>("/api/pages/:pageId", async (request, reply) => {
    const { tenantId } = request.user;
    const page = await PageModel.findOneAndUpdate(
      { _id: request.params.pageId, tenantId },
      { $set: request.body },
      { new: true },
    );
    if (!page) return reply.status(404).send({ error: "Page not found" });
    return page;
  });

  fastify.delete<{ Params: { pageId: string } }>(
    "/api/pages/:pageId",
    async (request, reply) => {
      const { tenantId } = request.user;
      const page = await PageModel.findOneAndDelete({
        _id: request.params.pageId,
        tenantId,
      });
      if (!page) return reply.status(404).send({ error: "Page not found" });
      return { success: true };
    },
  );
}
