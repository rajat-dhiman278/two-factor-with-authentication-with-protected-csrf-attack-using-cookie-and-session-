import { createClient } from "redis";

export let redisClient;
export const connectRedis = async () => {
  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl) {
    console.error("Missing redis url");
    process.exit(1);
  }

  redisClient = createClient({ url: redisUrl });

  redisClient.on("error", (err) => {
    console.error("❌ Redis Client Error:", err.message);
  });

  try {
    await redisClient.connect();
    console.log("✅ Connected to Redis successfully");
  } catch (err) {
    console.error("❌ Redis connection failed:", err.message);
    process.exit(1);
  }
};
