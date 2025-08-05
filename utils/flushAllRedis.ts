import { redis } from "../Services/redis"; // Adjust this path as needed

const flushAllRedis = async () => {
    try {
        await redis.flushall();
        console.log("✅ All Redis keys cleared using FLUSHALL.");
    } catch (error) {
        console.error("❌ Error while flushing Redis:", error);
    } finally {
        redis.disconnect();
    }
};

flushAllRedis();
