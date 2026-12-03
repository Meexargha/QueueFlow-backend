Today's roadmap – Day 2
Today's target
Backend development

1. Verify GitHub push
   
   Confirm yesterday's code is safely pushed to GitHub.
2. Complete POST /api/jobs
   
   Save a real job into PostgreSQL using Prisma.
3. Understand Fastify architecture
   
   Connect job.routes.js → job.controller.js → job.service.js.
4. Create test data
   
   Create a test User and use its ID to create jobs.
5. Test with Postman
   
   Verify that jobs are actually stored in PostgreSQL.

Today's expected outcome
By the end of today's session:
- POST API should work.
- Jobs should be saved in PostgreSQL.
- GET /api/jobs should retrieve real database records.
- You'll understand how route, controller and service work together.
We'll keep PATCH and DELETE for the next session if needed.