import { RequestHandler } from "express";
import { sendErrorResponse } from "src/utils/helper";
import jwt from "jsonwebtoken";
import UserModel from "src/models/user.model";
import PasswordResetTokenModel from "src/models/password-reset-token.model";
import { JWT_SECRET } from "src/constants";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  verified: boolean;
  avatar?: string;
  // accessToken?: string;
}

declare global {
  namespace Express {
    interface Request {
      user: UserProfile;
    }
  }
}

export const isAuth: RequestHandler = async (req, res, next) => {
  try {
    const authToken = req.headers.authorization;

    if (!authToken)
      return sendErrorResponse({
        res,
        message: "Unauthorized Request",
        statusCode: 403,
      });

    const token = authToken.split("Bearer ")[1];

    console.log("token", token);

    const payload = jwt.verify(token, JWT_SECRET) as {
      id: string;
    };

    const user = await UserModel.findById(payload.id);

    if (!user)
      return sendErrorResponse({
        res,
        message: "Unauthorized Request",
        statusCode: 403,
      });

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      verified: user.verified,
      avatar: user.avatar?.url,
      // accessToken: token,
    };

    next();
  } catch (error) {
    console.log("error", error);
    if (error instanceof jwt.TokenExpiredError) {
      return sendErrorResponse({
        res,
        message: "Session Expired",
        statusCode: 401,
      });
    }

    if (error instanceof jwt.JsonWebTokenError) {
      return sendErrorResponse({
        res,
        message: "Unauthorized Access",
        statusCode: 403,
      });
    }

    next(error);
  }
};
export const isValidPasswordResetToken: RequestHandler = async (
  req,
  res,
  next
) => {
  const { id, token } = req.body;

  const resetPassToken = await PasswordResetTokenModel.findOne({ owner: id });

  if (!resetPassToken) {
    return sendErrorResponse({
      res,
      message: "Unauthorized Request",
      statusCode: 403,
    });
  }

  const isMatched = await resetPassToken.compareToken(token);

  if (!isMatched) {
    return sendErrorResponse({
      res,
      message: "Unauthorized Request",
      statusCode: 403,
    });
  }

  next();
};
