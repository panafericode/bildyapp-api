import { Router } from "express";
import {
  createDeliveryNote,
  deleteDeliveryNote,
  getDeliveryNoteById,
  getDeliveryNotePdf,
  listDeliveryNotes,
  signDeliveryNote
} from "../controllers/deliverynote.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.js";
import {
  createDeliveryNoteSchema,
  signDeliveryNoteSchema
} from "../validators/deliverynote.validator.js";

const router = Router();

router.use(authMiddleware);

router.post("/", validate(createDeliveryNoteSchema), createDeliveryNote);
router.get("/", listDeliveryNotes);
router.get("/:id", getDeliveryNoteById);
router.get("/pdf/:id", getDeliveryNotePdf);
router.patch("/:id/sign", validate(signDeliveryNoteSchema), signDeliveryNote);
router.delete("/:id", deleteDeliveryNote);

export default router;
