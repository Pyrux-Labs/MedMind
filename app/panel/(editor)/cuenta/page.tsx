import type { Metadata } from "next";
import ActionForm from "@/components/Panel/ActionForm";
import Field from "@/components/Panel/Field";
import { card } from "@/components/Panel/styles";
import { requireEditor } from "@/lib/panel/session";
import { changePassword } from "../../actions";

export const metadata: Metadata = { title: "Mi cuenta" };

export default async function AccountPage() {
    const { email } = await requireEditor();
    return (
        <div className="flex max-w-md flex-col gap-8">
            <h1 className="main-title">Mi cuenta</h1>
            <p className="text">Entraste con {email}.</p>
            <section className={`${card} flex flex-col gap-5`}>
                <h2 className="subtitle">Cambiar la contraseña</h2>
                <ActionForm action={changePassword} submit="Cambiar">
                    {/* so the password manager knows whose it is */}
                    <input type="text" name="username" value={email} autoComplete="username" readOnly hidden />
                    <Field
                        label="Contraseña actual"
                        name="current"
                        type="password"
                        autoComplete="current-password"
                        required
                    />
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
                        label="Otra vez la nueva"
                        name="repeat"
                        type="password"
                        autoComplete="new-password"
                        required
                    />
                </ActionForm>
            </section>
        </div>
    );
}
