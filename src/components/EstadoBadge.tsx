import { CircleCheck, CircleX, Clock, Scissors, type LucideIcon } from "lucide-react";
import type { EstadoTurno } from "../types";

// Cada estado se comunica de TRES formas: texto, icono y color.
// El color solo es un refuerzo: quien no distingue colores (o usa un
// lector de pantalla) sigue entendiendo el estado por el texto.
//
// Record<EstadoTurno, ...> obliga a tener una entrada por cada estado.
// Si mañana se agrega un estado nuevo a EstadoTurno y aquí falta,
// TypeScript marca error en este objeto.
const ESTILOS_ESTADO: Record<EstadoTurno, { texto: string; Icono: LucideIcon; clases: string }> = {
    pendiente: { texto: "En espera", Icono: Clock, clases: "bg-borde text-texto" },
    atendiendo: { texto: "Atendiendo", Icono: Scissors, clases: "bg-primario/10 text-primario" },
    atendido: { texto: "Atendido", Icono: CircleCheck, clases: "bg-exito/10 text-exito" },
    ausente: { texto: "Ausente", Icono: CircleX, clases: "bg-peligro/10 text-peligro" },
}

type EstadoBadgeProps = {
    estado: EstadoTurno
}

export default function EstadoBadge({ estado }: EstadoBadgeProps) {
    const { texto, Icono, clases } = ESTILOS_ESTADO[estado]

    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${clases}`}>
            {/* El icono es decorativo: el texto ya dice el estado. */}
            <Icono width={14} height={14} aria-hidden="true" />
            {texto}
        </span>
    )
}
