import type { FastifyInstance } from "fastify";
import type { QuestionnaireInput, AIGeneratedKit, AIMessage } from "@tempflow/shared";
import { AIService } from "../services/ai/ai.service.js";
import { createAIProvider } from "../services/ai/provider-factory.js";
import { loadEnv } from "../config/env.js";

let aiService: AIService | null = null;

function getAIService(): AIService {
  if (!aiService) {
    const env = loadEnv();
    const provider = createAIProvider(env);
    aiService = new AIService(provider);
  }
  return aiService;
}

export async function aiRoutes(fastify: FastifyInstance) {
  fastify.addHook("preHandler", fastify.authenticate);

  fastify.post<{ Body: QuestionnaireInput }>(
    "/api/ai/generate-kit",
    async (request, reply) => {
      try {
        const service = getAIService();
        const kit = await service.generateKit(request.body);
        return kit;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "AI generation failed";
        return reply.status(500).send({ error: message });
      }
    },
  );

  fastify.post<{
    Body: { url: string; businessName?: string };
  }>("/api/ai/clone-from-url", async (request, reply) => {
    try {
      const { url, businessName } = request.body;
      if (!url || typeof url !== "string") {
        return reply.status(400).send({ error: "URL is required" });
      }
      const service = getAIService();
      const kit = await service.cloneFromUrl(url, businessName);
      return kit;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Clone failed";
      return reply.status(500).send({ error: message });
    }
  });

  fastify.post<{
    Body: {
      pageType: string;
      businessName?: string;
      industry?: string;
    };
  }>("/api/ai/generate-page", async (request, reply) => {
    try {
      const { pageType, businessName, industry } = request.body;
      if (!pageType || typeof pageType !== "string") {
        return reply.status(400).send({ error: "pageType is required" });
      }
      const service = getAIService();
      const result = await service.generatePage(pageType, businessName, industry);
      return result;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Page generation failed";
      return reply.status(500).send({ error: message });
    }
  });

  fastify.post<{
    Body: {
      currentKit: AIGeneratedKit;
      prompt: string;
      history: AIMessage[];
    };
  }>("/api/ai/refine", async (request, reply) => {
    try {
      const { currentKit, prompt, history } = request.body;
      const service = getAIService();
      const kit = await service.refineKit(currentKit, prompt, history);
      return kit;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "AI refinement failed";
      return reply.status(500).send({ error: message });
    }
  });
}
