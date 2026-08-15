import { asyncHandler } from "../utils/asyncHandler.js";
import { generateToken } from "../utils/generateToken.js";
import { setTokenCookie, clearTokenCookie } from "../utils/cookie.js";
import { generateOtp, generateResetToken, hashValue, OTP_TTL_MS, RESET_TOKEN_TTL_MS } from "../utils/otp.js";
import { sendOtpEmail } from "../utils/mailer.js";
import { sendSuccess } from "../utils/response.js";
import User from "../models/User.js";

function toPublicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
  };
}

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error("Name, email, and password are required");
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    res.status(409);
    throw new Error("An account with this email already exists");
  }

  const user = await User.create({ name, email, password, phone });

  setTokenCookie(res, generateToken(user._id));
  sendSuccess(res, { user: toPublicUser(user) }, "Account created", 201);
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error("Email and password are required");
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  setTokenCookie(res, generateToken(user._id));
  sendSuccess(res, { user: toPublicUser(user) }, "Logged in");
});

// GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
  sendSuccess(res, { user: toPublicUser(req.user) }, "OK");
});

// PATCH /api/auth/me — update own profile (email stays fixed: order history
// is matched on it, and it's the login identity).
export const updateMe = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;

  if (name !== undefined) {
    if (!name.trim()) {
      res.status(400);
      throw new Error("Name can't be empty");
    }
    req.user.name = name.trim();
  }

  if (phone !== undefined) req.user.phone = phone.trim();

  await req.user.save();
  sendSuccess(res, { user: toPublicUser(req.user) }, "Profile updated");
});

// PATCH /api/auth/password — change own password
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, password } = req.body;

  if (!currentPassword || !password) {
    res.status(400);
    throw new Error("Current and new password are required");
  }

  if (password.length < 6) {
    res.status(400);
    throw new Error("New password must be at least 6 characters");
  }

  const user = await User.findById(req.user._id).select("+password");
  if (!(await user.comparePassword(currentPassword))) {
    res.status(401);
    throw new Error("Current password is incorrect");
  }

  user.password = password;
  await user.save();

  setTokenCookie(res, generateToken(user._id));
  sendSuccess(res, { user: toPublicUser(user) }, "Password updated");
});

// POST /api/auth/logout
export const logout = asyncHandler(async (req, res) => {
  clearTokenCookie(res);
  sendSuccess(res, null, "Logged out");
});

// POST /api/auth/forgot-password
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    res.status(400);
    throw new Error("Email is required");
  }

  const user = await User.findOne({ email: email.toLowerCase() });

  if (user) {
    const otp = generateOtp();
    user.resetOtpHash = hashValue(otp);
    user.resetOtpExpires = new Date(Date.now() + OTP_TTL_MS);
    user.resetTokenHash = undefined;
    user.resetTokenExpires = undefined;
    await user.save();
    await sendOtpEmail(user.email, otp);
  }

  // Always respond the same way, whether or not the email is registered,
  // so this endpoint can't be used to enumerate accounts.
  sendSuccess(res, null, "If that email is registered, a reset code has been sent.");
});

// POST /api/auth/verify-otp
export const verifyOtp = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    res.status(400);
    throw new Error("Email and code are required");
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+resetOtpHash +resetOtpExpires",
  );

  const valid =
    user?.resetOtpHash &&
    user.resetOtpExpires &&
    user.resetOtpExpires.getTime() > Date.now() &&
    user.resetOtpHash === hashValue(otp);

  if (!valid) {
    res.status(400);
    throw new Error("Invalid or expired code");
  }

  const resetToken = generateResetToken();
  user.resetTokenHash = hashValue(resetToken);
  user.resetTokenExpires = new Date(Date.now() + RESET_TOKEN_TTL_MS);
  user.resetOtpHash = undefined;
  user.resetOtpExpires = undefined;
  await user.save();

  sendSuccess(res, { resetToken }, "Code verified");
});

// POST /api/auth/reset-password
export const resetPassword = asyncHandler(async (req, res) => {
  const { email, resetToken, password } = req.body;

  if (!email || !resetToken || !password) {
    res.status(400);
    throw new Error("Email, reset token, and new password are required");
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+resetTokenHash +resetTokenExpires",
  );

  const valid =
    user?.resetTokenHash &&
    user.resetTokenExpires &&
    user.resetTokenExpires.getTime() > Date.now() &&
    user.resetTokenHash === hashValue(resetToken);

  if (!valid) {
    res.status(400);
    throw new Error("Invalid or expired reset session — start over");
  }

  user.password = password;
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  await user.save();

  setTokenCookie(res, generateToken(user._id));
  sendSuccess(res, { user: toPublicUser(user) }, "Password updated");
});
