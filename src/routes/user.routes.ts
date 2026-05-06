import { Router } from "express";
import {
  changePassword,
  deleteUser,
  getMe,
  inviteUser,
  loginUser,
  logoutUser,
  refreshSession,
  registerUser,
  sendTestEmail,
  updatePersonalData,
  uploadCompanyLogo,
  upsertCompany,
  validateUserEmail
} from "../controllers/user.controller.js";
import { authMiddleware, authorize } from "../middleware/auth.middleware.js";
import { upload } from "../middleware/upload.js";
import { validate } from "../middleware/validate.js";
import {
  companySchema,
  inviteSchema,
  loginSchema,
  passwordSchema,
  personalDataSchema,
  refreshSchema,
  registerSchema,
  validationSchema
} from "../validators/user.validator.js";

const router = Router();

router.post("/register", validate(registerSchema), registerUser);
router.put("/validation", authMiddleware, validate(validationSchema), validateUserEmail);
router.post("/login", validate(loginSchema), loginUser);
router.put("/register", authMiddleware, validate(personalDataSchema), updatePersonalData);
router.patch("/company", authMiddleware, validate(companySchema), upsertCompany);
router.patch("/logo", authMiddleware, upload.single("logo"), uploadCompanyLogo);
router.get("/", authMiddleware, getMe);
router.post("/refresh", validate(refreshSchema), refreshSession);
router.post("/logout", authMiddleware, logoutUser);
router.delete("/", authMiddleware, deleteUser);
router.put("/password", authMiddleware, validate(passwordSchema), changePassword);
router.post("/invite", authMiddleware, authorize("admin"), validate(inviteSchema), inviteUser);
router.post("/test-email", authMiddleware, authorize("admin"), sendTestEmail);

export default router;
