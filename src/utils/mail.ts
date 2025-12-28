import nodemailer from "nodemailer";

const transport = nodemailer.createTransport({
  host: "sandbox.smtp.mailtrap.io",
  port: 2525,
  auth: {
    user: process.env.MAILTRAP_USER,
    pass: process.env.MAILTRAP_PASSWORD,
  },
});

const sendVerification = async (email: string, link: string) => {
  await transport.sendMail({
    from: "verification@smart-cycle-market.com",
    to: email,
    html: `<h1>Please click on <a href="${link}"> this link</a> to verify your account</h1>`,
  });
};

const sendPasswordResetLink = async (email: string, link: string) => {
  await transport.sendMail({
    from: "security@smart-cycle-market.com",
    to: email,
    html: `<h1>Please click on <a href="${link}"> this link</a> to update your password</h1>`,
  });
};

const sendPasswordUpdateMessage = async (email: string) => {
  await transport.sendMail({
    from: "security@smart-cycle-market.com",
    to: email,
    html: `<h1>Your password is updated, you can use your new password</h1>`,
  });
};

const mail = {
  sendVerification,
  sendPasswordResetLink,
  sendPasswordUpdateMessage,
};

export default mail;
