import type { Metadata } from "next";
import Link from "next/link";
import ActionForm from "@/components/Panel/ActionForm";
import Entrance from "@/components/Panel/Entrance";
import Field from "@/components/Panel/Field";
import { chooseNewPassword } from "../actions";

export const metadata: Metadata = { title: "Contraseña nueva" };

export default async function NewPasswordPage({
    searchParams,
}: {
    searchParams: Promise<{ token?: string | string[] }>;
}) {
    const { token } = await searchParams;
    return (
        <Entrance title="Elegí tu contraseña nueva">
            <ActionForm action={chooseNewPassword} submit="Guardar y entrar">
                <input type="hidden" name="token" value={String(token ?? "")} />
                <Field
                    label="Contraseña nueva"
                    hint="Al menos 10 caracteres."
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    minLength={10}
                    required
                />
                <Field
                    label="Otra vez"
                    name="repeat"
                    type="password"
                    autoComplete="new-password"
                    required
                />
            </ActionForm>
            <Link href="/panel/recuperar" className="label underline underline-offset-4 self-start py-2">
                Pedir otro link
            </Link>
        </Entrance>
    );
}
