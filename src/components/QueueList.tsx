/*import { Check, X } from "lucide-react";*/
import type { Turno } from "../types";
import type { EsperaFila } from "../lib/fila";
import EstadoBadge from "./EstadoBadge";

type QueueListProps = {
    turnos: Turno[]
    espera: EsperaFila
}

export default function QueueList({ turnos, espera }: QueueListProps) {
    return (
        <ul className="divide-y divide-borde">
            {turnos.map((turno, indice) => (
                <li
                    key={turno.id}
                    className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4"
                >
                    <span className="w-4 text-sm text-muted">
                        {indice + 1}
                    </span>
                    <div className="min-w-40 flex-1">
                        <p className="text-sm font-semibold">
                            {turno.cliente}
                        </p>
                        <p className="text-sm font-light text-muted">
                            {turno.servicio.nombre} · {turno.servicio.duracionMin} min
                        </p>
                    </div>
                    <EstadoBadge estado={turno.estado} />
                    {/* Solo los pendientes tienen espera: calcularEspera no
                        les asigna minutos a los demás estados. */}
                    {turno.estado === "pendiente" && (
                        <div className="text-right">
                            <p className="text-xs font-light text-muted">
                                Espera estimada
                            </p>
                            <p className="text-sm font-bold">
                                {Math.round(espera.porTurno[turno.id] ?? 0)} min
                            </p>
                        </div>
                    )}
                    {/* <div className="flex items-center gap-4">
                        <button
                            type="button"
                            className="flex cursor-pointer items-center gap-1.5 rounded-lg text-sm text-exito outline-none focus-visible:ring-2 focus-visible:ring-exito/30"
                        >
                            <Check width={16} height={16} aria-hidden="true" />
                            Atendido
                        </button>
                        <button
                            type="button"
                            className="flex cursor-pointer items-center gap-1.5 rounded-lg text-sm text-peligro outline-none focus-visible:ring-2 focus-visible:ring-peligro/30"
                        >
                            <X width={16} height={16} aria-hidden="true" />
                            Ausente
                        </button>
                    </div> */}
                </li>
            ))}
        </ul>
    )
}

