import app from "./app.js";

const startServer = async () => {
    try{
        await app.listen({
            port:3000,
            host:"0.0.0.0"
        });
        console.log("Server is running on port 3000");
    }
    catch(err){
        console.error("Error starting server:", err);
        process.exit(1);
    }
};

startServer();
