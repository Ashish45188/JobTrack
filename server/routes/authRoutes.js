import { Router } from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { createAccessToken } from "../config/auth.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BCRYPT_MAX_BYTES = 72;

function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
  };
}

router.post("/register", async (request, response) => {
  const name =
    typeof request.body?.name === "string" ? request.body.name.trim() : "";
  const email =
    typeof request.body?.email === "string"
      ? request.body.email.trim().toLowerCase()
      : "";
  const password =
    typeof request.body?.password === "string" ? request.body.password : "";

  if (name.length < 2 || name.length > 80) {
    return response.status(400).json({
      success: false,
      message: "Name must be between 2 and 80 characters.",
    });
  }
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return response.status(400).json({
      success: false,
      message: "Enter a valid email address.",
    });
  }
  if (
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > BCRYPT_MAX_BYTES
  ) {
    return response.status(400).json({
      success: false,
      message: "Password must be at least 8 characters and no more than 72 bytes.",
    });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = new User({ name, email, passwordHash });
  const token = createAccessToken(user._id);
  await user.save();

  return response.status(201).json({
    success: true,
    user: publicUser(user),
    token,
  });
});

router.post("/login", async (request, response) => {
  const email =
    typeof request.body?.email === "string"
      ? request.body.email.trim().toLowerCase()
      : "";
  const password =
    typeof request.body?.password === "string" ? request.body.password : "";

  if (!EMAIL_PATTERN.test(email) || !password) {
    return response.status(400).json({
      success: false,
      message: "Enter your email address and password.",
    });
  }

  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return response.status(401).json({
      success: false,
      message: "Email or password is incorrect.",
    });
  }

  return response.json({
    success: true,
    user: publicUser(user),
    token: createAccessToken(user._id),
  });
});

router.get("/me", requireAuth, async (request, response) => {
  const user = await User.findById(request.userId);
  if (!user) {
    return response.status(401).json({
      success: false,
      message: "Account not found.",
    });
  }

  return response.json({ success: true, user: publicUser(user) });
});

export default router;
