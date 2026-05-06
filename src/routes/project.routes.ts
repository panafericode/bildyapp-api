import { Router } from "express";
import {
  createProject,
  deleteProject,
  getProjectById,
  listArchivedProjects,
  listProjects,
  restoreProject,
  updateProject
} from "../controllers/project.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.js";
import { createProjectSchema, updateProjectSchema } from "../validators/project.validator.js";

const router = Router();

router.use(authMiddleware);

router.post("/", validate(createProjectSchema), createProject);
router.put("/:id", validate(updateProjectSchema), updateProject);
router.get("/", listProjects);
router.get("/archived", listArchivedProjects);
router.get("/:id", getProjectById);
router.delete("/:id", deleteProject);
router.patch("/:id/restore", restoreProject);

export default router;
