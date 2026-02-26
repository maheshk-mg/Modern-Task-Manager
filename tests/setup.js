require('dotenv').config();
const mongoose = require('mongoose');

if (!process.env.JWT_SECRET) process.env.JWT_SECRET = 'test-secret';

beforeAll(async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/task-manager-test';
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
});

afterAll(async () => {
  await mongoose.connection.close();
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
});
