import { Router } from "express";
import { authController } from "./auth.controller";

const router = Router();

router.post("/login", authController.userLogin);

router.post("/refresh-token", authController.generateToekn);

export const authRoute = router;
