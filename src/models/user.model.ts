import { compare, genSalt, hash } from "bcrypt";
import { model, Schema, Document } from "mongoose";

interface UserMethods {
  comparePassword(password: string): Promise<boolean>;
}

export interface UserDocument extends Document, UserMethods {
  name: string;
  email: string;
  password: string;
  verified: boolean;
  tokens: string[];
  avatar?: {
    url: string;
    id: string;
  };
}

const userSchema = new Schema<UserDocument, {}, UserMethods>(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    verified: {
      type: Boolean,
      default: false,
    },
    tokens: [String],
    avatar: {
      type: Object,
      url: String,
      id: String,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre("save", async function () {
  if (this.isModified("password")) {
    const salt = await genSalt(10);
    this.password = await hash(this.password, salt);
  }
});

userSchema.methods.comparePassword = async function (password) {
  return await compare(password, this.password);
};

const UserModel = model<UserDocument>("User", userSchema);

export default UserModel;
