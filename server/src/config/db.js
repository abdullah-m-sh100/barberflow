import mongoose from 'mongoose';

export async function connectDB(uri) {
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  // Build indexes (incl. the unique slot index that prevents double booking).
  await Promise.all(Object.values(mongoose.models).map((m) => m.syncIndexes()));
  console.log('MongoDB connected');
}
