import {
  createJobController,
  getAllJobsController,
  getJobByIdController,
  updateJobController,
  deleteJobController,
  getJobLogsController,
} from "../controllers/job.controller.js";

async function jobRoutes(fastify, options) {
  // POST - Create a new job
  fastify.post("/jobs", createJobController);

  // GET - Get all jobs
  fastify.get("/jobs", getAllJobsController);

  // GET - Get a job by ID
  fastify.get("/jobs/:id", getJobByIdController);

  // PATCH - Update a job by ID
  fastify.patch("/jobs/:id", updateJobController);

  // DELETE - Delete a job by ID
  fastify.delete("/jobs/:id", deleteJobController);

  fastify.get("/jobs/:id/logs", getJobLogsController);
}

export default jobRoutes;
// epeorrttttttttttttt