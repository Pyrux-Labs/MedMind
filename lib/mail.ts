import "server-only";
import nodemailer, { type SendMailOptions } from "nodemailer";
import { env } from "@/lib/env";

/** Sends a mail from the site's mailbox. Throws when it doesn't go out. */
export async function sendMail(mail: Omit<SendMailOptions, "from">) {
    const transporter = nodemailer.createTransport({
        host: env("SMTP_HOST"),
        port: Number(process.env.SMTP_PORT ?? 587),
        secure: process.env.SMTP_SECURE === "true",
        auth: { user: env("SMTP_USER"), pass: env("SMTP_PASS") },
    });
    await transporter.sendMail({
        from: {
            name: process.env.SMTP_FROM_NAME ?? "MedMind",
            address: process.env.SMTP_FROM ?? env("SMTP_USER"),
        },
        ...mail,
    });
}
