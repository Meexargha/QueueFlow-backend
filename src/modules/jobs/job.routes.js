import * as jobController from "./job.controller.js";

export default async function jobRoutes(fastify, options) {
  fastify.get("/", jobController.getJobs);
  fastify.post("/", jobController.createJob);
  fastify.get("/:id", jobController.getJobById);
}
