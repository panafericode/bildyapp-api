import { Router } from "express";
import {
  createClient,
  deleteClient,
  getClientById,
  listArchivedClients,
  listClients,
  restoreClient,
  updateClient
} from "../controllers/client.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.js";
import { createClientSchema, updateClientSchema } from "../validators/client.validator.js";

const router = Router();

router.use(authMiddleware);

router.post("/", validate(createClientSchema), createClient);
router.put("/:id", validate(updateClientSchema), updateClient);
router.get("/", listClients);
router.get("/archived", listArchivedClients);
router.get("/:id", getClientById);
router.delete("/:id", deleteClient);
router.patch("/:id/restore", restoreClient);

export default router;
