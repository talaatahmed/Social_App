import nodemailer from "nodemailer";
import { EventEmitter } from "node:events";
import { IEmailArgument } from "../../Common";

export const emailEmitter = new EventEmitter();

emailEmitter.on("sendEmail", (args: IEmailArgument) => {
  console.log("The sending Email event is started ...");
  sendEmail(args);
});

export const sendEmail = async ({ to, cc, subject, content, attachments = [] }: IEmailArgument) => {
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com", //"localhost",
    port: 465,
    secure: true,
    auth: {
      user: process.env.USER_EMAIL,
      pass: process.env.USER_PASSWORD,
    },
    tls: {
      rejectUnauthorized: false, //only for testing but in production it should be true (the default value)
    },
  });

  const info = await transporter.sendMail({
    from: { name: "Social App (noreply)", address: process.env.USER_EMAIL! },
    to,
    cc,
    subject,
    html: content,
    attachments,
  });
  return info;
};
