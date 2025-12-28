import { RequestHandler } from "express";
import UserModel from "src/models/user.model";
import crypto from "crypto";
import AuthVerificationTokenModel from "src/models/auth-verification-token.model";
import { sendErrorResponse } from "src/utils/helper";
import jwt from "jsonwebtoken";
import mail from "src/utils/mail";
import {
  JWT_EXPIRES,
  JWT_SECRET,
  PASSWORD_RESET_LINK,
  VERIFICATION_LINK,
} from "src/constants";
import PasswordResetTokenModel from "src/models/password-reset-token.model";
import { isValidObjectId } from "mongoose";
import cloudUploader from "src/cloud";

export const createNewUser: RequestHandler = async (req, res) => {
  const { name, email, password } = req.body;

  const existingUser = await UserModel.findOne({ email });

  if (existingUser) {
    return sendErrorResponse({
      res,
      message: "Unauthorized Request, email is already in use!",
      statusCode: 401,
    });
  }

  const user = await UserModel.create({ name, email, password });

  const token = crypto.randomBytes(36).toString("hex");

  await AuthVerificationTokenModel.create({
    owner: user._id,
    token,
  });

  const link = `${VERIFICATION_LINK}?id=${user._id}&token=${token}`;

  // Looking to send emails in production? Check out our Email API/SMTP product!

  await mail.sendVerification(user.email, link);

  res.status(200).json({ success: true, message: "Please check your inbox" });
};

export const verifyEmail: RequestHandler = async (req, res) => {
  const { id, token } = req.body;

  console.log("id", id);
  const authToken = await AuthVerificationTokenModel.findOne({ owner: id });

  if (!authToken) {
    return sendErrorResponse({
      res,
      message: "Unauthorized Request, user not found!",
      statusCode: 403,
    });
  }

  const isMatched = await authToken.compareToken(token as string);

  if (!isMatched) {
    return sendErrorResponse({
      res,
      message: "Unauthorized Request",
      statusCode: 403,
    });
  }

  await UserModel.findByIdAndUpdate(id, { verified: true });

  await AuthVerificationTokenModel.findByIdAndDelete(authToken._id);

  res.status(200).json({
    success: true,
    message: "Thanks for joining us, Your email is verified",
  });
};

export const signIn: RequestHandler = async (req, res) => {
  const { email, password } = req.body;

  const user = await UserModel.findOne({ email });

  if (!user) {
    return sendErrorResponse({
      res,
      message: "Email/Password mismatch",
      statusCode: 403,
    });
  }

  const isMatched = await user.comparePassword(password);

  if (!isMatched)
    return sendErrorResponse({
      res,
      message: "Email/Password mismatch",
      statusCode: 403,
    });

  const payload = { id: user._id.toString() };

  const accessToken = jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES,
  });

  const refreshToken = jwt.sign(payload, JWT_SECRET);

  if (!user.tokens) user.tokens = [refreshToken];
  else user.tokens.push(refreshToken);

  await user.save();

  res.status(200).json({
    success: true,
    profile: {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      verified: user.verified,
      avatar: user?.avatar?.url,
    },
    tokens: {
      refresh: refreshToken,
      access: accessToken,
    },
  });
};

export const sendProfile: RequestHandler = async (req, res) => {
  console.log("req.user", req.user);
  res.status(200).json({ success: true, profile: req.user });
};

export const generateVerificationLink: RequestHandler = async (req, res) => {
  const { id } = req.user;
  const token = crypto.randomBytes(36).toString("hex");
  await AuthVerificationTokenModel.findOneAndDelete({ owner: id });

  await AuthVerificationTokenModel.create({ owner: id, token });
  const link = `${VERIFICATION_LINK}?id=${id}&token=${token}`;

  await mail.sendVerification(req.user.email, link);

  res.status(200).json({
    success: true,
    message: "Please check your inbox",
  });
};

export const grantAccessToken: RequestHandler = async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return sendErrorResponse({
      res,
      message: "Unauthorized Request",
      statusCode: 403,
    });
  }

  const payload = jwt.verify(refreshToken, JWT_SECRET) as { id: string };

  if (!payload.id) {
    return sendErrorResponse({
      res,
      message: "Unauthorized Request",
      statusCode: 401,
    });
  }

  const user = await UserModel.findOne({
    _id: payload.id,
    tokens: refreshToken,
  });

  if (!user) {
    // user is compromised, remove all the previous tokens
    await UserModel.findByIdAndUpdate(payload.id, { tokens: [] });
    return sendErrorResponse({
      res,
      message: "Unauthorized Request",
      statusCode: 403,
    });
  }

  const newAccessToken = jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES,
  });

  const newRefreshToken = jwt.sign(payload, JWT_SECRET);

  const filteredTokens = user.tokens.filter((t) => t !== refreshToken);

  user.tokens = filteredTokens;

  user.tokens.push(newRefreshToken);

  await user.save();

  console.log("newRefreshToken", newRefreshToken);
  console.log("newAccessToken", newAccessToken);
  res.status(200).json({
    success: true,
    tokens: {
      refresh: newRefreshToken,
      access: newAccessToken,
    },
  });
};

export const signOut: RequestHandler = async (req, res) => {
  const { refreshToken } = req.body;
  const user = await UserModel.findOne({
    _id: req.user.id,
    tokens: refreshToken,
  });

  if (!user) {
    return sendErrorResponse({
      res,
      message: "Unauthorized Request",
      statusCode: 403,
    });
  }

  const newTokens = user.tokens.filter((t) => t !== refreshToken);

  user.tokens = newTokens;

  await user.save();

  res.status(200).json({ success: true, message: "Successfully signed out" });
};

export const generateForgetPasswordLink: RequestHandler = async (req, res) => {
  const { email } = req.body;

  const user = await UserModel.findOneAndUpdate({ email });

  if (!user)
    return sendErrorResponse({
      res,
      message: "Account not found",
      statusCode: 404,
    });

  // remove token
  await PasswordResetTokenModel.findOneAndDelete({ owner: user._id });

  // create new token
  const token = crypto.randomBytes(36).toString("hex");

  await PasswordResetTokenModel.create({ owner: user._id, token });

  const link = `${PASSWORD_RESET_LINK}?id=${user._id}&token=${token}`;

  await mail.sendPasswordResetLink(user.email, link);

  res.status(200).json({ success: true, message: "Please check your inbox" });
};

export const grantValid: RequestHandler = async (req, res) => {
  res.status(200).json({ success: true, valid: true });
};

export const updatePassword: RequestHandler = async (req, res) => {
  const { id, password } = req.body;

  const user = await UserModel.findById(id);

  if (!user) {
    return sendErrorResponse({
      res,
      message: "Unauthorized Request",
      statusCode: 403,
    });
  }

  const matched = user.comparePassword(password);

  if (!matched) {
    return sendErrorResponse({
      res,
      message: "The new password must be different!",
      statusCode: 403,
    });
  }

  user.password = password;
  await user.save();

  await PasswordResetTokenModel.findOneAndDelete({ owner: user._id });

  await mail.sendPasswordUpdateMessage(user.email);

  res
    .status(200)
    .json({ success: true, message: "Password resets successfully" });
};

export const updateProfile: RequestHandler = async (req, res) => {
  const { name } = req.body;

  if (typeof name !== "string" || name.trim().length < 3) {
    return sendErrorResponse({
      res,
      message: "Invalid name!",
      statusCode: 422,
    });
  }

  await UserModel.findByIdAndUpdate(req.user.id, { name });

  res.status(200).json({
    success: true,
    profile: {
      ...req.user,
      name,
    },
  });
};

export const updateAvatar: RequestHandler = async (req, res) => {
  const { avatar } = req.files;

  if (Array.isArray(avatar)) {
    return sendErrorResponse({
      res,
      message: "Multiple files are not allowed!",
      statusCode: 422,
    });
  }

  if (!avatar.mimetype?.startsWith("image/")) {
    return sendErrorResponse({
      res,
      message: "Invalid file type!",
      statusCode: 422,
    });
  }

  const user = await UserModel.findById(req.user.id);

  if (!user) {
    return sendErrorResponse({
      res,
      message: "User not found!",
      statusCode: 404,
    });
  }

  if (user.avatar?.id) {
    await cloudUploader.destroy(user.avatar.id);
  }

  const { secure_url: url, public_id: id } = await cloudUploader.upload(
    avatar.filepath,
    {
      width: 300,
      height: 300,
      crop: "thumb",
      gravity: "face",
    }
  );

  user.avatar = { url, id };
  await user.save();

  res.status(200).json({
    success: true,
    profile: {
      ...req.user,
      avatar: user.avatar.url,
    },
  });
};

export const sendPublicProfile: RequestHandler = async (req, res) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return sendErrorResponse({
      res,
      message: "Invalid profile id!",
      statusCode: 422,
    });
  }

  const user = await UserModel.findById(id);

  if (!user) {
    return sendErrorResponse({
      res,
      message: "Profile not found!",
      statusCode: 404,
    });
  }

  res.status(200).json({
    success: true,
    profile: {
      id: user._id.toString(),
      name: user.name,
      avatar: user.avatar?.url,
    },
  });
};
