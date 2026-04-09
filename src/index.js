import mongoose from "mongoose";
import { app } from "./app.js";
import { config } from "./config/index.js";

const bootstrap = async () => {
  if (!config.mongoUri) {
    throw new Error("MONGO_URI is required");
  }

  await mongoose.connect(config.mongoUri);
  app.listen(config.port, () => {
    console.log(`BildyApp API listening on port ${config.port}`);
  });
};

bootstrap().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
