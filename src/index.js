import app from "./app.js";
import { connectDatabase, disconnectDatabase } from "./config/database.js";
import { env, validateEnv } from "./config/env.js";

let server;
let shuttingDown = false;

async function startServer() {
  validateEnv();

  try {
    await connectDatabase();
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown database error";
    console.error(message);
    process.exit(1);
  }

  server = app.listen(env.port, () => {
    console.log(
      `CourseHub API is running on http://localhost:${env.port} (${env.nodeEnv})`,
    );
  });

  server.on("error", (error) => {
    if (error?.code === "EADDRINUSE") {
      console.error(`Port ${env.port} is already in use.`);
    } else {
      console.error(
        `Server error: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }

    process.exit(1);
  });
}

async function shutdown(signal) {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;
  console.log(`${signal} received. Shutting down gracefully...`);

  if (server) {
    try {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    } catch {
      console.error("Failed to close the HTTP server cleanly.");
    }
  }

  try {
    await disconnectDatabase();
  } catch {
    console.error("Failed to disconnect from the database cleanly.");
  }

  console.log("Server closed.");
  process.exit(0);
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));

startServer().catch((error) => {
  const message = error instanceof Error ? error.message : "Unknown startup error";
  console.error(`Failed to start server: ${message}`);
  process.exit(1);
});
