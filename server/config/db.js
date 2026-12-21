import dns from "node:dns";
import mongoose from "mongoose";

export async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error("MongoDB connection failed: MONGODB_URI is not set.");
    throw new Error("Missing MONGODB_URI");
  }

  try {
    dns.setServers(["8.8.8.8"]);
    console.log("MongoDB DNS servers:", dns.getServers());
    await mongoose.connect(uri);
    console.log("MongoDB connected successfully.");
  } catch (error) {
    const errorName = error instanceof Error ? error.name : "UnknownError";
    const errorCode =
      typeof error === "object" && error !== null && "code" in error
        ? error.code
        : undefined;
    const errorMessage =
      error instanceof Error ? error.message : String(error);
    const safeMessage = errorMessage.replace(
      /mongodb(?:\+srv)?:\/\/[^\s"'<>]+/gi,
      "[MongoDB URI redacted]",
    );

    console.error("MongoDB connection failed:", {
      name: errorName,
      code: errorCode,
      message: safeMessage,
    });
    throw new Error("MongoDB connection failed.");
  }
}
