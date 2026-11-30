import { Router } from "express";
import { authController } from "./auth.controller";
import { validateRequest } from "../../middleware/validateRequest";
import { signupSchema } from "./auth.validation";

const router = Router();

router.post(
  "/signup",
  validateRequest(signupSchema),
  authController.signupUser,
);

export const authRoute = router;
