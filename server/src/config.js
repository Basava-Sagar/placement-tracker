import 'dotenv/config';

export const PORT = process.env.PORT || 5050;
export const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/placement_tracker';
