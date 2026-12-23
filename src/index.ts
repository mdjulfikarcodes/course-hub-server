import { Server } from "http";
import app from "./app";
import { connectDatabase, disconnectDatabase } from "./config/database";
import { env } from "./config/env";

let server: Server | undefined;

async function startServer(): Promise<void> {
  server = app.listen(env.port, () => {
    console.log(`CourseHub API is running on http://localhost:${env.port} (${env.nodeEnv})`);
  });

  try {
    await connectDatabase();
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown database error";
    console.error(message);
  }
}

async function shutdown(signal: string): Promise<void> {
  console.log(`${signal} received. Shutting down gracefully...`);

  if (server) {
    await new Promise<void>((resolve, reject) => {
      server!.close((error) => (error ? reject(error) : resolve()));
    });
  }

  await disconnectDatabase();
  console.log("Server closed.");
  process.exit(0);
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
