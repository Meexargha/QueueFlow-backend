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
    const job = await createJobService(request.body);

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
    const { status, priority, payload } = request.body;

    const allowedStatuses = ["PENDING", "PROCESSING", "COMPLETED", "FAILED"];

    if (status !== undefined && !allowedStatuses.includes(status)) {
      return reply.code(400).send({
        success: false,
        message: "Invalid status value",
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

// DELETE - Delete a job by ID
export const deleteJobController = async (request, reply) => {
  try {
    const deletedJob = await deleteJob(request.params.id);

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
