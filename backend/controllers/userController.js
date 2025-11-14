import TryCatch from "../middlewares/TryCatch.js";
import sanitize from "mongo-sanitize";
import { loginSchema, registerSchema } from "../helpers/validation_schema.js";
import { handleZodError } from "../utils/handleZodError.js";
import { redisClient } from "../config/redisConnection.js";
import bcryptjs from "bcryptjs";
import crypto from "crypto";
import User from "../models/User.js";
import { sendMail } from "../config/sendMail.js";
import { getOtpHtml, getVerifyEmailHtml } from "../config/html.js";
import {
  generateAccessToken,
  generateToken,
  revokeRefreshToken,
  verifyRefreshToken,
} from "../config/generateToken.js";
import { generateCSRFToken } from "../config/csrfMiddleware.js";

export const registerUser = TryCatch(async (req, res) => {
  const sanitizedBody = sanitize(req.body);
  const validation = registerSchema.safeParse(sanitizedBody);
  if (handleZodError(res, validation)) return;
  const { name, email, password } = validation.data;

  const rateLimitKey = `register-rate-limit: ${req.ip}:${email}`;

  if (await redisClient.get(rateLimitKey)) {
    return res.status(429).json({
      message: "Too many requests, try again later",
    });
  }

  const checkExistingUser = await User.findOne({ email });

  if (checkExistingUser) {
    return res.status(400).json({
      message: "User already exist",
    });
  }

  const hashedPassword = await bcryptjs.hash(password, 10);
  const verifyToken = crypto.randomBytes(32).toString("hex");

  const verifyKey = `verify:${verifyToken}`;

  const datatoStore = JSON.stringify({
    name,
    email,
    password: hashedPassword,
  });
  await redisClient.set(verifyKey, datatoStore, { EX: 300 }); // validate only for 5 minutes

  const subject = "verify your email for Account creation";
  const html = getVerifyEmailHtml({ email, token: verifyToken });

  await sendMail({ email, subject, html });

  await redisClient.set(rateLimitKey, "true", { EX: 60 }); // expires in 1 minute

  res.json({
    success: true,
    message:
      "If your email is valid, a verification link has been sent. it will expire in 5 minutes",
  });
});

export const verifyUser = TryCatch(async (req, res) => {
  const { token } = req.params;
  if (!token) {
    return res.status(400).json({
      message: "Verification token is required",
    });
  }
  const verifyKey = `verify:${token}`;

  const userDataJson = await redisClient.get(verifyKey);
  if (!userDataJson) {
    return res.status(400).json({
      message: "token is expired",
    });
  }

  await redisClient.del(verifyKey);
  const userData = JSON.parse(userDataJson);

  const checkExistingUser = await User.findOne({ email: userData.email });

  if (checkExistingUser) {
    return res.status(400).json({
      message: "User already exist",
    });
  }

  const newUser = await User.create({
    name: userData.name,
    email: userData.email,
    password: userData.password,
  });

  res.status(201).json({
    success: true,
    message: "Email verified successfully, you can now log in",
    user: {
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
    },
  });
});

export const loginUser = TryCatch(async (req, res) => {
  const sanitizedBody = sanitize(req.body);
  const validation = loginSchema.safeParse(sanitizedBody);
  if (handleZodError(res, validation)) return;
  const { email, password } = validation.data;

  const rateLimitKey = `login-rate-limit: ${req.ip}:${email}`;

  if (await redisClient.get(rateLimitKey)) {
    return res.status(429).json({
      message: "Too many requests, try again later",
    });
  }

  const user = await User.findOne({
    email,
  });

  if (!user) {
    return res.status(400).json({
      message: "Invalid Email",
    });
  }

  const comparedPassword = await bcryptjs.compare(password, user.password);

  if (!comparedPassword) {
    return res.status(400).json({
      message: "Invalid password",
    });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  console.log("otp", otp);
  const otpKey = `login-otp:${email}`;
  await redisClient.set(otpKey, JSON.stringify(otp), { EX: 300 }); // OTP valid for 5 minutes

  const subject = "OTP for verification";

  const html = getOtpHtml({ email, otp });

  await sendMail({ email, subject, html });

  await redisClient.set(rateLimitKey, "true", { EX: 60 }); // expires in 1 minute

  res.json({
    success: true,
    message:
      "If your email is valid, an OTP has been sent. it will expire in 5 minutes",
  });
});

export const verifyOtp = TryCatch(async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) {
    return res.status(400).json({
      message: "Email and OTP are required",
    });
  }

  const otpKey = `login-otp:${email}`;
  const storedOtpString = await redisClient.get(otpKey);
  if (!storedOtpString) {
    return res.status(400).json({
      message: "OTP is expired",
    });
  }

  const storedOtp = JSON.parse(storedOtpString);

  if (storedOtp !== otp) {
    return res.status(400).json({
      message: "Invalid OTP",
    });
  }

  await redisClient.del(otpKey);

  let user = await User.findOne({
    email,
  });

  const tokenData = await generateToken(user._id, res);

  res.status(200).json({
    success: true,
    message: `Welcome ${user.name}`,
    user,
    sessionInfo: {
      sessionId: tokenData.sessionId,
      loginTime: new Date().toISOString(),
      crsfToken: tokenData.csrfToken,
    },
  });
});

export const myProfile = TryCatch(async (req, res) => {
  const user = req.user;
  const sessionId = req.sessionId;

  const sessionData = await redisClient.get(`session:${sessionId}`);
  let sessionInfo = null;
  if (sessionData) {
    const parsedSession = JSON.parse(sessionData);
    sessionInfo = {
      sessionId,
      loginTime: parsedSession.createdAt,
      lastActivity: parsedSession.lastActivity,
    };
  }

  res.json({ user, sessionInfo });
});

export const refreshTokenFunc = TryCatch(async (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) {
    return res.status(401).json({
      message: "Invalid refresh token",
    });
  }

  const decode = await verifyRefreshToken(refreshToken);
  if (!decode) {
    res.clearCookie("refreshToken");
    res.clearCookie("accessToken");
    res.clearCookie("csrfToken");
    return res.status(401).json({
      message: "Session Expired. Please login",
    });
  }
  generateAccessToken(decode.id, decode.sessionId, res);
  res.status(200).json({
    success: true,
    message: "Token refreshed",
  });
});

export const logoutUser = TryCatch(async (req, res) => {
  const userId = req.user._id;
  await revokeRefreshToken(userId);
  res.clearCookie("refreshToken");
  res.clearCookie("accessToken");
  res.clearCookie("csrfToken");

  await redisClient.del(`user:${userId}`);

  res.json({
    success: true,
    message: "user logout successfully",
  });
});

export const refreshCSRF = TryCatch(async (req, res) => {
  const userId = req.user._id;
  const newCSRFToken = await generateCSRFToken(userId, res);

  res.json({
    message: "CSRF token refreshed successfully",
    csrfToken: newCSRFToken,
  });
});

export const adminController = TryCatch(async (req, res) => {
  res.json({
    message: "Hello Admin",
  });
});
