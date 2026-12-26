import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import ActionForm from "@/components/Panel/ActionForm";
import Entrance from "@/components/Panel/Entrance";
import Field from "@/components/Panel/Field";
import { getEditor } from "@/lib/panel/session";
import { login } from "../actions";

export const metadata: Metadata = { title: "Entrar" };

export default async function LoginPage() {
    if (await getEditor()) redirect("/panel");
    return (
        <Entrance title="Panel de noticias">
            <ActionForm action={login} submit="Entrar">
                <Field label="Mail" name="email" type="email" autoComplete="username" required />
                <Field
                    label="Contraseña"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                />
            </ActionForm>
            <Link href="/panel/recuperar" className="label underline underline-offset-4 self-start py-2">
                Me olvidé la contraseña
            </Link>
        </Entrance>
    );
}
