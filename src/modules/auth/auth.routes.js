import authService from "./auth.service.js";

export default async function authRoutes(fastify, options) {
  fastify.post("/login", async (request, reply) => {
    const result = await authService.login(request.body);
    return reply.send(result);
  });

  fastify.post("/register", async (request, reply) => {
    const result = await authService.register(request.body);
    return reply.status(201).send(result);
  });
}
