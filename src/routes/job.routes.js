import fastify from "fastify";

const app = fastify({logger: true});

app.post("/api/jobs",async (request, reply) => {
   const userId= request.body.userId;   
   const jobType= request.body.jobType;
   const payLoad = request.body.payLoad;
   const priority = request.body.priority;
   
   return {
    success: true,
    message: "Job created successfully",
    data: {
        userId,
        jobType,
        payLoad,
        priority
    }   
   };
});
//get all jobs

app.get("/api/jobs", async (request, reply) => {
    // In a real application, you would fetch jobs from a database
        const jobs = await prisma.job.findMany(); // Assuming you have a Job model in your Prisma schema    

    
    return {
        success: true,
        message: "Jobs fetched successfully",
        data: jobs
    };
});

app.patch("/api/jobs/:id",async(request, reply) => {
    try{
    const jobId = request.params.id;
    const { status } = request.body;

    // In a real application, you would update the job status in a database
    const updatedJob = await prisma.job.update({
        where: { id: jobId },
        data: { status }
    });

    return {
        success: true,
        message: "Job status updated successfully",
        data: updatedJob
    };
} catch (error) {
    return {
        success: false,
        message: "Error updating job status",
        error: error.message
    };
}
});

export default app;