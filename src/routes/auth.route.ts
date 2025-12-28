import { Router } from "express";
import {
  createNewUser,
  generateForgetPasswordLink,
  generateVerificationLink,
  grantAccessToken,
  grantValid,
  sendProfile,
  sendPublicProfile,
  signIn,
  signOut,
  updateAvatar,
  updatePassword,
  updateProfile,
  verifyEmail,
} from "../controllers/auth.controller";
import validate from "src/middlewares/validator";
import {
  newUserSchema,
  resetPassSchema,
  singInSchema,
  verifyTokenSchema,
} from "src/utils/validationSchema";
import {
  isAuth,
  isValidPasswordResetToken,
} from "src/middlewares/isAuth.middleware";
import fileParser from "src/middlewares/file-parser.middleware";

const authRouter = Router();

authRouter.post("/sign-up", validate(newUserSchema), createNewUser);

authRouter.post("/verify", validate(verifyTokenSchema), verifyEmail);

authRouter.post("/sign-in", validate(singInSchema), signIn);

authRouter.get("/profile", isAuth, sendProfile);

authRouter.get("/verify-token", isAuth, generateVerificationLink);

authRouter.post("/refresh-token", grantAccessToken);

authRouter.post("/sign-out", isAuth, signOut);

authRouter.post("/forget-pass", generateForgetPasswordLink);

authRouter.post(
  "/verify-pass-reset-token",
  validate(verifyTokenSchema),
  isValidPasswordResetToken,
  grantValid
);

authRouter.post(
  "/reset-pass",
  validate(resetPassSchema),
  isValidPasswordResetToken,
  updatePassword
);

authRouter.patch("/update-profile", isAuth, updateProfile);

authRouter.patch("/update-avatar", isAuth, fileParser, updateAvatar);

authRouter.get("/profile/:id", isAuth, sendPublicProfile);

export default authRouter;
