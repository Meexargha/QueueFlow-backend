import fastify from "fastify";

async function jobRoutes(fastify, options) {
  // POST - Create a new job
  fastify.post("/jobs", async (request, reply) => {
    const userId = request.body.userId;
    const jobType = request.body.jobType;
    const payload = request.body.payload;
    const priority = request.body.priority;

    return {
      success: true,
      message: "Job details received successfully",
      data: {
        userId,
        jobType,
        payload,
        priority,
      },
    };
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
         try{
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
           const allowedStatuses = [
             "pending",
             "in_progress",
             "completed",
             "failed",
           ];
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
         }catch(error){
            return reply.code(500).send({
                success: false,
                message: "Error updating job",
                error: error.message,
              });
         }
    });
}
export default jobRoutes;
