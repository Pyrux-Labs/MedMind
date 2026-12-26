import type { Metadata } from "next";
import Link from "next/link";
import ActionForm from "@/components/Panel/ActionForm";
import Entrance from "@/components/Panel/Entrance";
import Field from "@/components/Panel/Field";
import { requestNewPassword } from "../actions";

export const metadata: Metadata = { title: "Contraseña nueva" };

export default function RecoverPage() {
    return (
        <Entrance
            title="Contraseña nueva"
            text="Escribí el mail con el que entrás al panel y te mandamos un link para elegir otra contraseña."
        >
            <ActionForm action={requestNewPassword} submit="Mandame el link">
                <Field label="Mail" name="email" type="email" autoComplete="username" required />
            </ActionForm>
            <Link href="/panel/login" className="label underline underline-offset-4 self-start py-2">
                Volver
            </Link>
        </Entrance>
    );
}
