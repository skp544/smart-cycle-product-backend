import { isValidObjectId } from "mongoose";
import * as yup from "yup";
import categories from "./categories";
import { parseISO } from "date-fns";

const emailRegEx = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+.[a-zA-Z]{2,}$/;
const passwordRegEx =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&.#])[A-Za-z\d@$!%*?&.#]{8,}$/;

yup.addMethod(yup.string, "email", function validateEmail(message) {
  return this.matches(emailRegEx, {
    message,
    name: "email",
    excludeEmptyString: true,
  });
});

const password = {
  password: yup
    .string()
    .required("password is missing!")
    .min(8, "Password should be at least 8 chars long!")
    .matches(passwordRegEx, "Password is not strong enough!"),
};

const emailAndPasswordValidation = {
  email: yup.string().email("Invalid email").required("email is missing!"),
  ...password,
};

export const newUserSchema = yup.object({
  name: yup.string().required("Name is missing!"),
  ...emailAndPasswordValidation,
});

export const singInSchema = yup.object({
  ...emailAndPasswordValidation,
});

const tokenAndId = {
  id: yup.string().test({
    name: "valid-id",
    message: "Invalid user id",
    test: (value) => {
      return isValidObjectId(value);
    },
  }),
  token: yup.string().required("Token is missing!"),
};

export const verifyTokenSchema = yup.object({
  ...tokenAndId,
});

export const resetPassSchema = yup.object({
  ...tokenAndId,
  ...password,
});

export const newProductSchema = yup.object({
  name: yup.string().required("Name is missing!"),
  description: yup.string().required("Description is missing!"),
  category: yup
    .string()
    .oneOf(categories, "Invalid Category")
    .required("Category is missing!"),
  price: yup
    .string()
    .transform((value) => {
      if (isNaN(+value)) return "";
      return +value;
    })
    .required("Price is missing!"),
  purchasingDate: yup
    .string()
    .transform((value) => {
      try {
        return parseISO(value);
      } catch (error) {
        return "";
      }
    })
    .required("Purchasing date is missing!"),
});
