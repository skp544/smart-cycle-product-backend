import { compare, genSalt, hash } from "bcrypt";
import { model, Schema, Document, Types } from "mongoose";

interface AuthVerificationTokenMethods {
  compareToken(token: string): Promise<boolean>;
}

interface AuthVerificationTokenDocument
  extends Document,
    AuthVerificationTokenMethods {
  owner: Types.ObjectId;
  token: string;
  createdAt: Date;
}

const authVerificationTokenSchema = new Schema<
  AuthVerificationTokenDocument,
  {},
  AuthVerificationTokenMethods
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
    expires: 60 * 60 * 24,
  },
});

authVerificationTokenSchema.pre("save", async function () {
  if (this.isModified("token")) {
    const salt = await genSalt(10);
    this.token = await hash(this.token, salt);
  }
});

authVerificationTokenSchema.methods.compareToken = async function (token) {
  return await compare(token, this.token);
};

const AuthVerificationTokenModel = model<AuthVerificationTokenDocument>(
  "AuthVerificationToken",
  authVerificationTokenSchema
);

export default AuthVerificationTokenModel;
