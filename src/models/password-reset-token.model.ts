import { compare, genSalt, hash } from "bcrypt";
import { model, Schema, Document, Types } from "mongoose";

interface PasswordResetTokenMethods {
  compareToken(token: string): Promise<boolean>;
}

interface PasswordResetTokenDocument
  extends Document,
    PasswordResetTokenMethods {
  owner: Types.ObjectId;
  token: string;
  createdAt: Date;
}

const passwordResetTokenSchema = new Schema<
  PasswordResetTokenDocument,
  {},
  PasswordResetTokenMethods
>({
  owner: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  token: {
    type: String,
    required: true,
  },

  createdAt: {
    type: Date,
    default: Date.now(),
    expires: 60 * 60,
  },
});

passwordResetTokenSchema.pre("save", async function () {
  if (this.isModified("token")) {
    const salt = await genSalt(10);
    this.token = await hash(this.token, salt);
  }
});

passwordResetTokenSchema.methods.compareToken = async function (token) {
  return await compare(token, this.token);
};

const PasswordResetTokenModel = model<PasswordResetTokenDocument>(
  "PasswordResetToken",
  passwordResetTokenSchema
);

export default PasswordResetTokenModel;
