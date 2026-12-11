import {
  createJob as createJobService,
  getAllJobs,
  getJobById,
  updateJob,
  deleteJob,
  getJobLogs
} from "../services/job.service.js";

import {isValidUUID}from "../utils/validator.js";

// POST - Create a new job
export const createJobController = async (request, reply) => {
  try {
    const { userId, jobType, payload, priority } = request.body ?? {};

    // Validate userId
    if (!isValidUUID(userId)) {
      return reply.code(400).send({
        success: false,
        message: "Invalid userId",
      });
    }

    // Validate jobType
    if (typeof jobType !== "string" || jobType.trim() === "") {
      return reply.code(400).send({
        success: false,
        message: "Invalid jobType",
      });
    }

    // Validate payload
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

    const job = await createJobService({
      userId,
      jobType: jobType.trim(),
      payload,
      priority,
    });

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
    const { id } = request.params;

    if (!isValidUUID(id)) {
      return reply.code(400).send({
        success: false,
        message: "Invalid job ID",
      });
    }

    const job = await getJobById(id);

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
    const { id } = request.params;
    const { status, priority, payload } = request.body ?? {};

    if (!isValidUUID(id)) {
      return reply.code(400).send({
        success: false,
        message: "Invalid job ID",
      });
    }

    // Reject unsupported fields
    const allowedFields = ["status", "priority", "payload"];
    const bodyFields = Object.keys(request.body ?? {});

    const hasUnsupportedFields = bodyFields.some(
      (field) => !allowedFields.includes(field),
    );

    if (hasUnsupportedFields) {
      return reply.code(400).send({
        success: false,
        message: "Request contains unsupported fields",
      });
    }

    // Reject empty update requests
    if (bodyFields.length === 0) {
      return reply.code(400).send({
        success: false,
        message: "At least one field is required for update",
      });
    }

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

    const updatedJob = await updateJob(id, {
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

// DELETE - Delete a job by ID
export const deleteJobController = async (request, reply) => {
  try {
    const { id } = request.params;

    if (!isValidUUID(id)) {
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

// GET - Get logs for a specific job
export const getJobLogsController = async (request, reply) => {
  try {
    // 1. Extract job ID
    const { id } = request.params;

    // 2. Validate UUID
    if (!isValidUUID(id)) {
      return reply.code(400).send({
        success: false,
        message: "Invalid job ID",
      });
    }

    // 3. Check whether job exists
    const job = await getJobById(id);

    if (!job) {
      return reply.code(404).send({
        success: false,
        message: "Job not found",
      });
    }

    // 4. Fetch job logs
    const logs = await getJobLogs(id);

    // 5. Return response
    return reply.code(200).send({
      success: true,
      message: "Job logs fetched successfully",
      data: logs,
    });

  } catch (error) {
    request.log.error(error);

    return reply.code(500).send({
      success: false,
      message: "Failed to fetch job logs",
    });
  }
};
