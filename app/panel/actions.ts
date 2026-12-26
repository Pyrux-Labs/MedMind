"use server";

import { createClient as createSupabase } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { env } from "@/lib/env";
import { sendMail } from "@/lib/mail";
import type { FormState } from "@/lib/panel/result";
import { getEditor } from "@/lib/panel/session";
import { BASE_URL } from "@/lib/site";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const PASSWORD_MIN = 10;
const field = (form: FormData, name: string) => String(form.get(name) ?? "");

function loginError(error: { code?: string; status?: number }): string {
    if (error.code === "invalid_credentials")
        return "El mail o la contraseña no coinciden.";
    if (error.status === 429)
        return "Hubo demasiados intentos. Esperá unos minutos y probá de nuevo.";
    console.error("Panel login:", error);
    return "No se pudo entrar. Probá de nuevo en un momento.";
}

/** The new password of a form, or what's wrong with it. */
function newPassword(form: FormData): { password: string } | FormState {
    const password = field(form, "password");
    if (password.length < PASSWORD_MIN)
        return { error: `La contraseña necesita al menos ${PASSWORD_MIN} caracteres.` };
    if (new TextEncoder().encode(password).length > 72)
        return { error: "La contraseña es demasiado larga." };
    if (password !== field(form, "repeat"))
        return { error: "Las dos contraseñas nuevas no son iguales." };
    return { password };
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({
        email: field(form, "email").trim(),
        password: field(form, "password"),
    });
    if (error) return { error: loginError(error) };
    redirect("/panel");
}

export async function logout() {
    const supabase = await createClient();
    await supabase.auth.signOut({ scope: "local" });
    redirect("/panel/login");
}

export async function changePassword(
    _: FormState,
    form: FormData,
): Promise<FormState> {
    const editor = await getEditor();
    if (!editor) redirect("/panel/login");
    const next = newPassword(form);
    if (!("password" in next)) return next;

    // The current password is checked apart, without touching the open session.
    const apart = createSupabase(
        env("SUPABASE_URL"),
        env("SUPABASE_PUBLISHABLE_KEY"),
        { auth: { persistSession: false, autoRefreshToken: false } },
    );
    const { error: wrong } = await apart.auth.signInWithPassword({
        email: editor.email,
        password: field(form, "current"),
    });
    if (wrong)
        return {
            error:
                wrong.code === "invalid_credentials"
                    ? "La contraseña actual no es esa."
                    : loginError(wrong),
        };
    const { error } = await editor.supabase.auth.updateUser(next);
    if (error && error.code !== "same_password") {
        console.error("Panel password:", error);
        return { error: "No se pudo cambiar. Probá de nuevo en un momento." };
    }
    return { done: "Listo, la contraseña quedó cambiada." };
}

/** Sends the link to choose a new password. The answer is the same, and as fast, whether or not the account exists. */
export async function requestNewPassword(
    _: FormState,
    form: FormData,
): Promise<FormState> {
    const email = field(form, "email").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        return { error: "Escribí el mail con el que entrás." };
    after(async () => {
        try {
            const admin = createAdminClient();
            const allowed = await admin.rpc("can_reset_password", {
                p_email: email,
            });
            if (allowed.error) throw allowed.error;
            if (!allowed.data) return;
            const { data, error } = await admin.auth.admin.generateLink({
                type: "recovery",
                email,
            });
            if (error) throw error;
            const link = `${BASE_URL}/panel/nueva-clave?token=${data.properties.hashed_token}`;
            await sendMail({
                to: email,
                subject: "Contraseña nueva para el panel de MedMind",
                text: `Hola:\n\nPara elegir una contraseña nueva, abrí este link:\n${link}\n\nSirve una sola vez y durante una hora. Si no lo pediste, no hace falta que hagas nada: tu contraseña sigue igual.\n`,
            });
        } catch (error) {
            console.error("Panel: new password mail not sent", error);
        }
    });
    return {
        done: "Si hay una cuenta con ese mail, en unos minutos te llega un link para elegir la contraseña nueva. Fijate también en el correo no deseado.",
    };
}

/** Second half: the link's token is only spent once the new password is fine. */
export async function chooseNewPassword(
    _: FormState,
    form: FormData,
): Promise<FormState> {
    const next = newPassword(form);
    if (!("password" in next)) return next;
    const supabase = await createClient();
    const { error: expired } = await supabase.auth.verifyOtp({
        type: "recovery",
        token_hash: field(form, "token"),
    });
    if (expired)
        return { error: "Este link venció o ya se usó. Pedí uno nuevo." };
    const { error } = await supabase.auth.updateUser(next);
    if (error && error.code !== "same_password") {
        console.error("Panel password:", error);
        return { error: "No se pudo cambiar. Pedí un link nuevo." };
    }
    redirect("/panel");
}
