import type { FastifyInstance } from "fastify";
import { TemplateModel } from "../models/index.js";

export async function templatesRoutes(fastify: FastifyInstance) {
  fastify.addHook("preHandler", fastify.authenticate);

  fastify.get<{
    Querystring: { type?: string; industry?: string; search?: string };
  }>("/api/templates", async (request) => {
    const { tenantId } = request.user;
    const filter: Record<string, unknown> = {
      $or: [{ tenantId }, { tenantId: { $exists: false } }],
    };
    if (request.query.type) {
      filter.type = request.query.type;
    }
    if (request.query.industry) {
      filter.industry = request.query.industry;
    }
    if (request.query.search) {
      const re = new RegExp(request.query.search, "i");
      filter.$and = [
        {
          $or: [
            { name: re },
            { description: re },
            { industry: re },
            { tags: re },
          ],
        },
      ];
    }
    return TemplateModel.find(filter).sort({ updatedAt: -1 });
  });

  fastify.get<{ Params: { id: string } }>(
    "/api/templates/:id",
    async (request, reply) => {
      const template = await TemplateModel.findById(request.params.id);
      if (!template)
        return reply.status(404).send({ error: "Template not found" });
      return template;
    },
  );

  fastify.post<{
    Body: {
      type: "kit" | "page" | "block";
      name: string;
      category?: string;
      industry?: string;
      description?: string;
      tags?: string[];
      schemaJson: unknown[];
      globalStyles?: Record<string, unknown>;
    };
  }>("/api/templates", async (request, reply) => {
    const { tenantId } = request.user;
    const template = await TemplateModel.create({
      ...request.body,
      tenantId,
    });
    return reply.status(201).send(template);
  });

  fastify.post<{ Params: { id: string } }>(
    "/api/templates/:id/clone",
    async (request, reply) => {
      const { tenantId } = request.user;
      const source = await TemplateModel.findById(request.params.id);
      if (!source)
        return reply.status(404).send({ error: "Template not found" });

      const clone = await TemplateModel.create({
        tenantId,
        type: source.type,
        name: `${source.name} (Copy)`,
        category: source.category,
        industry: source.industry,
        description: source.description,
        tags: source.tags,
        schemaJson: source.schemaJson,
        globalStyles: source.globalStyles,
      });
      return reply.status(201).send(clone);
    },
  );
}
