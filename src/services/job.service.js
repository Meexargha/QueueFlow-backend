import prisma from "../lib/prisma.js";

// contains-> the business logic for job management, including creating, retrieving, updating, and deleting jobs, as well as fetching job logs. It interacts with the database using Prisma ORM to perform CRUD operations on the Job and JobLog models.

// POST - Create a new job
export const createJob = async (jobData) => {
  return await prisma.job.create({
    data: {
      userId: jobData.userId,
      jobType: jobData.jobType,
      payload: jobData.payload,
      priority: jobData.priority ?? 1,
    },
  });
};

// GET - Get all jobs
export const getAllJobs = async () => {
  return await prisma.job.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });
};

// GET - Get a job by ID
export const getJobById = async (jobId) => {
  return await prisma.job.findUnique({
    where: {
      id: jobId,
    },
  });
};

// PATCH - Update a job by ID
export const updateJob = async (jobId, jobData) => {
  try {
    return await prisma.job.update({
      where: {
        id: jobId,
      },
      data: {
        ...(jobData.status !== undefined && {
          status: jobData.status,
        }),
        ...(jobData.priority !== undefined && {
          priority: jobData.priority,
        }),
        ...(jobData.payload !== undefined && {
          payload: jobData.payload,
        }),
      },
    });
  } catch (error) {
    if (error.code === "P2025") {
      return null;
    }

    throw error;
  }
};

// DELETE - Delete a job by ID
export const deleteJob = async (jobId) => {
  try {
    return await prisma.job.delete({
      where: {
        id: jobId,
      },
    });
  } catch (error) {
    if (error.code === "P2025") {
      return null;
    }

    throw error;
  }
};
// GET - Get logs for a specific job
export const getJobLogs = async (jobId) => {
  return await prisma.jobLog.findMany({
    where: {
      jobId,
    },
    orderBy: {
      createdAt: "asc",
    },
  });
};