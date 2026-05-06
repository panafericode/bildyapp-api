import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

let mongoServer: MongoMemoryServer;

process.env.NODE_ENV = "test";
process.env.GMAIL_SMTP_USER = "test@gmail.com";
process.env.GMAIL_APP_PASSWORD = "app_password";
process.env.GMAIL_TO = "dest@gmail.com";
process.env.SLACK_WEBHOOK_URL = "";

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  const { collections } = mongoose.connection;
  const cleanups = Object.values(collections).map((collection) => collection.deleteMany({}));
  await Promise.all(cleanups);
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});
