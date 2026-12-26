import { FIELD_MAX, fileProblem } from "@/lib/contact";
import { env } from "@/lib/env";
import { sendMail } from "@/lib/mail";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const reject = (error: string) =>
    Response.json({ ok: false, error }, { status: 400 });

export async function POST(request: Request) {
    try {
        const form = await request.formData();
        // A field nobody sees: only a bot fills it, and it's told everything went well.
        if (form.get("honeypot")) return Response.json({ ok: true });

        const field = (name: keyof typeof FIELD_MAX) =>
            String(form.get(name) ?? "").trim().slice(0, FIELD_MAX[name]);
        const name = field("name").replace(/\s+/g, " ");
        const email = field("email");
        const message = field("message");
        if (!name || !message) return reject("fields");
        if (!EMAIL.test(email)) return reject("email");

        const file = form.get("file");
        const attached = file instanceof File && file.size > 0 ? file : null;
        const problem = attached && fileProblem(attached);
        if (problem) return reject(problem);

        await sendMail({
            to: env("SMTP_TO"),
            replyTo: { name, address: email },
            subject: `Consulta de ${name} desde el sitio`,
            text: [
                `Nombre: ${name}`,
                `Correo: ${email}`,
                `Teléfono: ${field("phone") || "—"}`,
                `País: ${field("country") || "—"}`,
                "",
                message,
            ].join("\n"),
            attachments: attached
                ? [
                      {
                          filename: attached.name,
                          content: Buffer.from(await attached.arrayBuffer()),
                      },
                  ]
                : [],
        });
        return Response.json({ ok: true });
    } catch (error) {
        console.error("Contact form:", error);
        return Response.json({ ok: false }, { status: 500 });
    }
}
