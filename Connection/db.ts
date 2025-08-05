import mongoose from 'mongoose';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/fantasy-app';
const MAX_RETRIES = 3;
const TIMEOUT_MS = 10000;

let retryCount = 0;

// Basic validation to ensure URI is set
if (!MONGO_URI) {
  console.error('❌ MONGO_URI is not defined in environment variables.');
  process.exit(1);
}

mongoose.connection.on('connected', () => {
  console.log('🟢 MongoDB connection established');
});

mongoose.connection.on('disconnected', () => {
  console.warn('🟠 MongoDB connection lost');
});

mongoose.connection.on('error', (err) => {
  console.error('🔴 MongoDB connection error:', err);
});

const tryConnect = async (): Promise<void> => {
  try {
    console.log(`MongoDB connection attempt ${retryCount + 1} of ${MAX_RETRIES}...`);

    await Promise.race([
      mongoose.connect(MONGO_URI, {
        serverSelectionTimeoutMS: TIMEOUT_MS,
      }),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Connection timeout after 10s')), TIMEOUT_MS)
      )
    ]);

    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    if (retryCount < MAX_RETRIES - 1) {
      retryCount++;
      console.log('⏳ Retrying in 3 seconds...');
      await new Promise(resolve => setTimeout(resolve, 3000));
      return tryConnect();
    } else {
      console.error('🚫 Max retries reached. Exiting...');
      process.exit(1);
    }
  }
};

tryConnect();

export default mongoose;
