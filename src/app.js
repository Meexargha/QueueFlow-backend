import Fastify from "fastify";

import primsa from "./lib/prisma.js";


const app = Fastify({
  logger: {
    transport: {
      target: "pino-pretty",
      options: {
        translateTime: "HH:MM:ss Z",
        ignore: "pid,hostname",
      },
    },
  },
}); 
// connect prisma with fastify
app.decorate("prisma", primsa);
// disconnect prisma when fastify closes
app.addHook("onClose", async (instance, done) => {
  await instance.prisma.$disconnect();
  done();
});

// register routes
// Home route
app.get("/", async (request, reply) => {
  return {
    success: true,
    message: "Welcome to QueueFlow API",
    version: "1.0.0",
  };
});

// Health check
/*
app.get("/health", async (request, reply) => {
  return {
    success: true,
    status: "healthy",
    service: "QueueFlow",
  };
});
*/

//database health check
app.get("/health/db",async (request,reply)=>{
  try {
    await app.prisma.$queryRaw`SELECT 1`;
    return {
      success: true,
      status: "healthy",
      service: "QueueFlow",
      database: "healthy",
    };
  } catch (error) {
    return {
      success: false,
      status: "unhealthy",
      service: "QueueFlow",
      database: "unhealthy",
      error: error.message,
    };
  }
});

export default app;
