import mongoose from "mongoose";

// MongoDB transactions need a replica set or a sharded cluster.
// Atlas supports them. Local standalone servers do not.
const UNSUPPORTED_CODES = new Set([20, 263, 251]);
let transactionsUnavailable = false;

function isUnsupportedTransactionError(error) {
  if (!error) {
    return false;
  }

  if (UNSUPPORTED_CODES.has(error.code)) {
    return true;
  }

  const message = String(error.message ?? "");

  return /Transaction numbers are only allowed on a replica set member or mongos|Transactions are not supported|does not support transactions/i.test(
    message,
  );
}

export function sessionOptions(session) {
  return session ? { session } : {};
}

// Run work inside a transaction when the database supports one.
// If transactions are not supported, run the same work without a session.
// Services keep a safe fallback path for that case.
export async function withTransaction(work) {
  if (mongoose.connection.readyState !== 1 || transactionsUnavailable) {
    return work(null);
  }

  let session;

  try {
    session = await mongoose.startSession();
  } catch {
    transactionsUnavailable = true;
    return work(null);
  }

  try {
    let result;

    await session.withTransaction(async () => {
      result = await work(session);
    });

    return result;
  } catch (error) {
    if (!isUnsupportedTransactionError(error)) {
      throw error;
    }

    transactionsUnavailable = true;
  } finally {
    await session.endSession();
  }

  return work(null);
}
