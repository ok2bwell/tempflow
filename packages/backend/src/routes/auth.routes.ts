import type { FastifyInstance } from "fastify";
import bcrypt from "bcrypt";
import { UserModel } from "../models/index.js";

export async function authRoutes(fastify: FastifyInstance) {
  fastify.post<{
    Body: { email: string; password: string; name?: string; tenantId?: string };
  }>("/api/auth/register", async (request, reply) => {
    const { email, password, name, tenantId } = request.body;
    const existing = await UserModel.findOne({ email });
    if (existing) {
      return reply.status(409).send({ error: "Email already registered" });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await UserModel.create({
      email,
      passwordHash,
      name: name ?? email,
      tenantId,
      role: "owner",
    });
    const token = fastify.jwt.sign({
      userId: user._id.toString(),
      tenantId: user.tenantId.toString(),
      role: user.role,
    });
    return reply.status(201).send({ token, user: { id: user._id, email: user.email, name: user.name, role: user.role } });
  });

  fastify.post<{ Body: { email: string; password: string } }>(
    "/api/auth/login",
    async (request, reply) => {
      const { email, password } = request.body;
      const user = await UserModel.findOne({ email });
      if (!user) {
        return reply.status(401).send({ error: "Invalid credentials" });
      }
      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        return reply.status(401).send({ error: "Invalid credentials" });
      }
      const token = fastify.jwt.sign({
        userId: user._id.toString(),
        tenantId: user.tenantId.toString(),
        role: user.role,
      });
      return { token, user: { id: user._id, email: user.email, name: user.name, role: user.role } };
    },
  );

  fastify.get("/api/me", {
    preHandler: [fastify.authenticate],
    handler: async (request) => {
      const user = await UserModel.findById(request.user.userId).select(
        "-passwordHash",
      );
      return user;
    },
  });
}
