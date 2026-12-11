import prisma from "./lib/prisma.js";
import { startWorker, stopWorker } from "./workers/job.worker.js";

// Start the background worker
const workerPromise = startWorker();

// Graceful shutdown
const shutdown = async () => {
  console.log("Shutting down QueueFlow Worker...");

  stopWorker();

  try {
    // Wait for the current job and worker loop to finish
    await workerPromise;

    // Disconnect Prisma
    await prisma.$disconnect();

    console.log("Worker shutdown completed.");
    process.exit(0);
  } catch (error) {
    console.error("Shutdown error:", error);
    await prisma.$disconnect();
    process.exit(1);
  }
};

// Handle termination signals
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

// Handle unexpected worker errors
workerPromise.catch(async (error) => {
  console.error("Worker crashed:", error);
  await prisma.$disconnect();
  process.exit(1);
});
