"use client";

import { primary } from "@/components/Panel/styles";

export default function PanelError({ reset }: { reset: () => void }) {
    return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 px-5 text-center">
            <h1 className="main-title">Algo salió mal</h1>
            <p className="text">
                No se pudo cargar esta parte del panel. Probá de nuevo en un momento.
            </p>
            <button type="button" onClick={reset} className={primary}>
                Reintentar
            </button>
        </div>
    );
}
