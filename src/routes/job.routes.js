//import fastify from "fastify";
async function jobRoutes(fastify, options) {
  // POST - Create a new job
  fastify.post("/jobs", async (request, reply) => {
    try {
      // 1. Get data from request body
      const { userId, jobType, payload, priority } = request.body;

      // 2. Validate required fields
      if (!userId || !jobType || payload === undefined) {
        return reply.code(400).send({
          success: false,
          message: "userId, jobType and payload are required",
        });
      }

      // 3. Save job in PostgreSQL using Prisma
      const newJob = await fastify.prisma.job.create({
        data: {
          userId,
          jobType,
          payload,
          priority: priority ?? 1,
        },
      });

      // 4. Return the created job
      return reply.code(201).send({
        success: true,
        message: "Job created successfully",
        data: newJob,
      });
    } catch (error) {
      request.log.error(error);

      if (error.code === "P2003") {
        return reply.code(400).send({
          success: false,
          message: "Invalid userId. User does not exist.",
        });
      }

      return reply.code(500).send({
        success: false,
        message: "Failed to create job",
      });
    }
  });

  // GET - Get all jobs
  fastify.get("/jobs", async (request, reply) => {
    const jobs = await fastify.prisma.job.findMany();

    return {
      success: true,
      message: "Jobs fetched successfully",
      data: jobs,
    };
  });

  // GET - Get a job by ID
  fastify.get("/jobs/:id", async (request, reply) => {
    const jobId = request.params.id;

    const job = await fastify.prisma.job.findUnique({
      where: {
        id: jobId,
      },
    });

    if (!job) {
      return reply.code(404).send({
        success: false,
        message: "Job not found",
      });
    }

    return {
      success: true,
      message: "Job fetched successfully",
      data: job,
    };
  });

  // PATCH - Update a job by ID
  fastify.patch("/jobs/:id", async (request, reply) => {
    try {
      // 1. Get job ID from URL
      const jobId = request.params.id;
      // 2. Get updated data from request body
      const { status, priority, payload } = request.body;
      // 3. Check whether the job exists
      const existingJob = await fastify.prisma.job.findUnique({
        where: {
          id: jobId,
        },
      });

      if (!existingJob) {
        return reply.code(404).send({
          success: false,
          message: "Job not found",
        });
      }
      // 4. Validate status
      const allowedStatuses = ["pending", "in_progress", "completed", "failed"];
      if (status && !allowedStatuses.includes(status)) {
        return reply.code(400).send({
          success: false,
          message: "Invalid status value",
        });
      }
      // 5. Update job in database
      const updatedJob = await fastify.prisma.job.update({
        where: {
          id: jobId,
        },
        data: {
          status: status || existingJob.status,
          priority: priority || existingJob.priority,
          payload: payload || existingJob.payload,
        },
      });
      // 6. Return updated job
      return {
        success: true,
        message: "Job updated successfully",
        data: updatedJob,
      };
    } catch (error) {
      return reply.code(500).send({
        success: false,
        message: "Error updating job",
        error: error.message,
      });
    }
  });
  // DELETE - Delete a job by ID
  fastify.delete("/jobs/:id",async (request, reply) => {
    try {
      const jobId = request.params.id;

      // Check if the job exists
      const existingJob = await fastify.prisma.job.findUnique({
        where: {
          id: jobId,
        },
      });

      if (!existingJob) {
        return reply.code(404).send({
          success: false,
          message: "Job not found",
        });
      }

      // Delete the job
      await fastify.prisma.job.delete({
        where: {
          id: jobId,
        },
      });

      return {
        success: true,
        message: "Job deleted successfully",
      };
    } catch (error) {
      return reply.code(500).send({
        success: false,
        message: "Error deleting job",
        error: error.message,
      });
    }
  });
  
}
export default jobRoutes;
