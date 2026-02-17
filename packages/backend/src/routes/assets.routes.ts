import type { FastifyInstance } from "fastify";
import multipart from "@fastify/multipart";
import { AssetModel, SiteModel } from "../models/index.js";
import {
  uploadToS3,
  deleteFromS3,
  urlToKey,
  isS3Configured,
} from "../services/s3.service.js";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/svg+xml",
]);
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export async function assetsRoutes(fastify: FastifyInstance) {
  await fastify.register(multipart, {
    limits: { fileSize: MAX_FILE_SIZE },
  });

  fastify.addHook("preHandler", fastify.authenticate);

  // Upload an image
  fastify.post<{ Params: { siteId: string } }>(
    "/api/sites/:siteId/assets",
    async (request, reply) => {
      if (!isS3Configured()) {
        return reply.status(503).send({ error: "File storage is not configured" });
      }

      const { tenantId } = request.user;
      const { siteId } = request.params;

      const site = await SiteModel.findOne({ _id: siteId, tenantId });
      if (!site) return reply.status(404).send({ error: "Site not found" });

      const data = await request.file();
      if (!data) return reply.status(400).send({ error: "No file uploaded" });

      if (!ALLOWED_TYPES.has(data.mimetype)) {
        return reply.status(400).send({
          error: `Invalid file type: ${data.mimetype}. Allowed: ${[...ALLOWED_TYPES].join(", ")}`,
        });
      }

      const buffer = await data.toBuffer();

      if (buffer.length > MAX_FILE_SIZE) {
        return reply.status(400).send({ error: "File exceeds 5MB limit" });
      }

      const safeName = data.filename.replace(/[^a-zA-Z0-9._-]/g, "_");
      const key = `${tenantId}/${siteId}/${Date.now()}-${safeName}`;

      const url = await uploadToS3(buffer, key, data.mimetype);

      const asset = await AssetModel.create({
        tenantId,
        siteId,
        filename: data.filename,
        mimeType: data.mimetype,
        url,
        size: buffer.length,
      });

      return reply.status(201).send(asset);
    },
  );

  // List assets for a site
  fastify.get<{ Params: { siteId: string } }>(
    "/api/sites/:siteId/assets",
    async (request, reply) => {
      const { tenantId } = request.user;
      const { siteId } = request.params;

      const site = await SiteModel.findOne({ _id: siteId, tenantId });
      if (!site) return reply.status(404).send({ error: "Site not found" });

      const assets = await AssetModel.find({ tenantId, siteId }).sort({
        createdAt: -1,
      });
      return assets;
    },
  );

  // Delete a single asset
  fastify.delete<{ Params: { assetId: string } }>(
    "/api/assets/:assetId",
    async (request, reply) => {
      const { tenantId } = request.user;
      const asset = await AssetModel.findOne({
        _id: request.params.assetId,
        tenantId,
      });
      if (!asset) return reply.status(404).send({ error: "Asset not found" });

      try {
        await deleteFromS3(urlToKey(asset.url));
      } catch (err) {
        fastify.log.warn({ err }, "Failed to delete from S3");
      }

      await asset.deleteOne();
      return reply.status(204).send();
    },
  );
}
