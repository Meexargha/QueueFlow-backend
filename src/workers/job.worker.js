import prisma from "../lib/prisma.js";

const POLL_INTERVAL = 3000;
const getRetryDelay = (attempts) => {
  return Math.pow(2, attempts) * 1000;
};

let isRunning = false;
let isStopping = false;

// Wait between polling cycles
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Record job events in JobLog
const logJobEvent = async (jobId, event, message) => {
  try {
    await prisma.jobLog.create({
      data: {
        jobId,
        event,
        message,
      },
    });
  } catch (error) {
    console.error("Job logging failed:", error.message);
  }
};

// Find and safely claim one pending job
const fetchPendingJob = async () => {
  const job = await prisma.job.findFirst({
    where: {
      status: "PENDING",
      OR:[
        {
          nextRetryAt: null
        },
          {
            nextRetryAt: { 
              lte: new Date() 

            } 
          },
      ],
    },
    orderBy: [
      {
        priority: "desc",
      },
      {
        createdAt: "asc",
      },
    ],
  });

  if (!job) {
    return null;
  }

  // Atomic claim: only one worker can change PENDING to PROCESSING
  const result = await prisma.job.updateMany({
    where: {
      id: job.id,
      status: "PENDING",
    },
    data: {
      status: "PROCESSING",
      attempts: {
        increment: 1,
      },
    },
  });

  // Another worker may have claimed it first
  if (result.count === 0) {
    return null;
  }

  const claimedJob = await prisma.job.findUnique({
    where: {
      id: job.id,
    },
  });

  if (claimedJob) {
    await logJobEvent(
      claimedJob.id,
      "PROCESSING",
      `Job processing started. Attempt ${claimedJob.attempts}`,
    );
  }

  return claimedJob;
};

// Execute a job according to its type
const executeJob = async (job) => {
  switch (job.jobType) {
    case "EMAIL":
      console.log("Executing EMAIL job:", job.id);
      break;

      case "TEST":
        console.log("Executing TEST job:", job.id);
       break;

      case "FAIL":
        console.log("Executing FAIL job:", job.id);
      throw new Error("Simulated email delivery failure");
      // Demonstration only: no actual email is sent.
      
    default:
      throw new Error(`Unsupported job type: ${job.jobType}`);
  }
};

// Process a claimed job
const processJob = async (job) => {
  try {
    console.log(`Processing job: ${job.id}`);

    await executeJob(job);

    await prisma.job.update({
      where: {
        id: job.id,
      },
      data: {
        status: "COMPLETED",
        completedAt: new Date(),
        nextRetryAt: null,
      },
    });

    await logJobEvent(job.id, "COMPLETED", "Job completed successfully.");

    console.log(`Job completed: ${job.id}`);
  } catch (error) {
    console.error(`Job failed: ${job.id}`, error.message);
    

    const shouldRetry = job.attempts < job.maxAttempts;

if (shouldRetry) {
  const retryDelay = getRetryDelay(job.attempts);
  const nextRetryAt = new Date(Date.now() + retryDelay);

  console.log(
    `Retrying job ${job.id} after ${retryDelay / 1000} seconds`
  );

  await prisma.job.update({
    where: {
      id: job.id,
    },
    data: {
      status: "PENDING",
      nextRetryAt: nextRetryAt,
    },
  });

  await logJobEvent(
    job.id,
    "RETRY",
    `Attempt ${job.attempts} failed. Retrying after ${
      retryDelay / 1000
    } seconds.`
  );

  // await sleep(retryDelay);

} else {
  await prisma.job.update({
    where: {
      id: job.id,
    },
    data: {
      status: "FAILED",
      nextRetryAt: null,
    },
  });

  await logJobEvent(
    job.id,
    "FAILED",
    `Job permanently failed after ${job.attempts} attempts.`
  );

  console.log(`Job permanently failed: ${job.id}`);
        }
    }
  };

// Main worker loop
const startWorker = async () => {
  if (isRunning) {
    console.log("Worker is already running.");
    return;
  }

  isRunning = true;
  isStopping = false;

  console.log("QueueFlow Worker started...");

  try {
    while (!isStopping) {
      try {
        const job = await fetchPendingJob();

        if (job) {
          await processJob(job);
        } else {
          await sleep(POLL_INTERVAL);
        }
      } catch (error) {
        console.error("Worker error:", error.message);
        await sleep(POLL_INTERVAL);
      }
    }
  } finally {
    isRunning = false;
    console.log("QueueFlow Worker stopped.");
  }
};

// Graceful shutdown
const stopWorker = () => {
  console.log("Stopping QueueFlow Worker...");
  isStopping = true;
};

export { fetchPendingJob, processJob, startWorker, stopWorker };
