import mongoose from "mongoose";
import { createServer } from "node:http";
import { app } from "./app.js";
import { config } from "./config/index.js";
import { initSocket } from "./services/socket.service.js";

const bootstrap = async () => {
  if (!config.mongoUri) {
    throw new Error("MONGO_URI is required");
  }

  await mongoose.connect(config.mongoUri);
  const httpServer = createServer(app);
  initSocket(httpServer);

  httpServer.listen(config.port, () => {
    console.log(`BildyApp API listening on port ${config.port}`);
  });
};

bootstrap().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
