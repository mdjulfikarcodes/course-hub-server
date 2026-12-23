import mongoose from "mongoose";
import { env } from "./env";

const connectionStates: Record<number, string> = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

const atlasAccessHint =
  "Check that your current public IP address is allowed in MongoDB Atlas under Network Access > IP Access List. Also check that the cluster is running and that your network allows outbound TLS on port 27017.";

function getSafeErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  return message
    .replace(/mongodb(\+srv)?:\/\/[^\s"'`]+/gi, "mongodb://<redacted>")
    .replace(/\/\/[^@\s/]+@/g, "//***@");
}

function getConnectionErrorMessage(error: unknown): string {
  const parts: string[] = [];

  if (error instanceof Error) {
    parts.push(error.message);

    const cause = (error as Error & { cause?: unknown }).cause;
    if (cause instanceof Error && cause.message) {
      parts.push(cause.message);
    }
  } else {
    parts.push(String(error));
  }

  const details = getSafeErrorMessage(parts.join(" | "));
  const isServerSelectionError =
    /server selection|Could not connect to any servers/i.test(details);

  return isServerSelectionError
    ? `MongoDB connection failed: ${details}. ${atlasAccessHint}`
    : `MongoDB connection failed: ${details}`;
}

mongoose.connection.on("error", (error) => {
  console.error(`MongoDB connection error: ${getSafeErrorMessage(error)}`);
});

mongoose.connection.on("disconnected", () => {
  console.warn("MongoDB disconnected");
});

mongoose.connection.on("reconnected", () => {
  console.log("MongoDB reconnected");
});

export async function connectDatabase(): Promise<void> {
  if (!env.mongodbUri) {
    throw new Error("MONGODB_URI is missing from the .env file");
  }

  try {
    await mongoose.connect(env.mongodbUri, {
      dbName: "coursehub",
      serverSelectionTimeoutMS: 10000,
    });
    console.log("MongoDB connected");
  } catch (error) {
    throw new Error(getConnectionErrorMessage(error));
  }
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}

export function getDatabaseState(): string {
  return connectionStates[mongoose.connection.readyState] ?? "unknown";
}
