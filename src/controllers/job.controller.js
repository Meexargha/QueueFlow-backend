import {
  createJob as createJobService,
  getAllJobs,
  getJobById,
  updateJob,
  deleteJob,
} from "../services/job.service.js";

// POST - Create a new job

export const createJobController = async (request, reply) => {
  try {
    const { userId, jobType, payload, priority } = request.body ?? {};

    // 1. Validate userId
    if (
      typeof userId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        userId,
      )
    ) {
      return reply.code(400).send({
        success: false,
        message: "Invalid userId",
      });
    }

    // 2. Validate jobType
    if (typeof jobType !== "string" || jobType.trim() === "") {
      return reply.code(400).send({
        success: false,
        message: "Invalid jobType",
      });
    }

    // 3. Validate payload
    if (
      payload === null ||
      typeof payload !== "object" ||
      Array.isArray(payload)
    ) {
      return reply.code(400).send({
        success: false,
        message: "Invalid payload. Payload must be a JSON object.",
      });
    }

    // 4. Validate priority
    if (
      priority !== undefined &&
      (!Number.isInteger(priority) || priority < 1)
    ) {
      return reply.code(400).send({
        success: false,
        message: "Priority must be a positive integer",
      });
    }

    // 5. Call service
    const job = await createJobService({
      userId,
      jobType: jobType.trim(),
      payload,
      priority,
    });

    // 6. Success response
    return reply.code(201).send({
      success: true,
      message: "Job created successfully",
      data: job,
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
};


// GET - Get all jobs
export const getAllJobsController = async (request, reply) => {
  try {
    const jobs = await getAllJobs();

    return reply.code(200).send({
      success: true,
      message: "Jobs fetched successfully",
      data: jobs,
    });
  } catch (error) {
    request.log.error(error);

    return reply.code(500).send({
      success: false,
      message: "Failed to fetch jobs",
    });
  }
};

// GET - Get a job by ID
export const getJobByIdController = async (request, reply) => {
  try {
    const job = await getJobById(request.params.id);

    if (!job) {
      return reply.code(404).send({
        success: false,
        message: "Job not found",
      });
    }

    return reply.code(200).send({
      success: true,
      message: "Job fetched successfully",
      data: job,
    });
  } catch (error) {
    request.log.error(error);

    return reply.code(500).send({
      success: false,
      message: "Failed to fetch job",
    });
  }
};

// PATCH - Update a job by ID

export const updateJobController = async (request, reply) => {
  try {
    const { status, priority, payload } = request.body ?? {};

    const allowedStatuses = ["PENDING", "PROCESSING", "COMPLETED", "FAILED"];

    // Validate status
    if (status !== undefined && !allowedStatuses.includes(status)) {
      return reply.code(400).send({
        success: false,
        message: "Invalid status value",
      });
    }

    // Validate priority
    if (
      priority !== undefined &&
      (!Number.isInteger(priority) || priority < 1)
    ) {
      return reply.code(400).send({
        success: false,
        message: "Priority must be a positive integer",
      });
    }

    // Validate payload
    if (
      payload !== undefined &&
      (payload === null ||
        typeof payload !== "object" ||
        Array.isArray(payload))
    ) {
      return reply.code(400).send({
        success: false,
        message: "Payload must be a JSON object",
      });
    }

    const updatedJob = await updateJob(request.params.id, {
      status,
      priority,
      payload,
    });

    if (!updatedJob) {
      return reply.code(404).send({
        success: false,
        message: "Job not found",
      });
    }

    return reply.code(200).send({
      success: true,
      message: "Job updated successfully",
      data: updatedJob,
    });
  } catch (error) {
    request.log.error(error);

    return reply.code(500).send({
      success: false,
      message: "Error updating job",
    });
  }
};



export const deleteJobController = async (request, reply) => {
  try {
    const { id } = request.params;

    // Validate job ID
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(id)) {
      return reply.code(400).send({
        success: false,
        message: "Invalid job ID",
      });
    }

    const deletedJob = await deleteJob(id);

    if (!deletedJob) {
      return reply.code(404).send({
        success: false,
        message: "Job not found",
      });
    }

    return reply.code(200).send({
      success: true,
      message: "Job deleted successfully",
    });
  } catch (error) {
    request.log.error(error);

    return reply.code(500).send({
      success: false,
      message: "Error deleting job",
    });
  }
};