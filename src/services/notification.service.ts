import { EventEmitter } from "node:events";

class NotificationService extends EventEmitter {}

export const notificationService = new NotificationService();

notificationService.on("user:registered", (payload: unknown) => {
  console.log("[event] user:registered", payload);
});

notificationService.on("user:verified", (payload: unknown) => {
  console.log("[event] user:verified", payload);
});

notificationService.on("user:invited", (payload: unknown) => {
  console.log("[event] user:invited", payload);
});

notificationService.on("user:deleted", (payload: unknown) => {
  console.log("[event] user:deleted", payload);
});

notificationService.on("client:new", (payload: unknown) => {
  console.log("[event] client:new", payload);
});

notificationService.on("project:new", (payload: unknown) => {
  console.log("[event] project:new", payload);
});

notificationService.on("deliverynote:new", (payload: unknown) => {
  console.log("[event] deliverynote:new", payload);
});

notificationService.on("deliverynote:signed", (payload: unknown) => {
  console.log("[event] deliverynote:signed", payload);
});
