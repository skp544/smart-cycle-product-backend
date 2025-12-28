import { Response } from "express";

type SendErrorResponseParams = {
  res: Response;
  message: string;
  statusCode?: number;
};

export const sendErrorResponse = ({
  res,
  message,
  statusCode = 500,
}: SendErrorResponseParams) => {
  res.status(statusCode).json({ success: false, message });
};
