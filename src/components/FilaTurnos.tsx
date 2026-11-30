import { Scissors } from "lucide-react";
import type { Turno } from "../types";
import Button from "./Button";
import { calcularEspera } from "../lib/fila";
import QueueList from "./QueueList";
import EstadoBadge from "./EstadoBadge";
import { useSyncExternalStore } from "react";

type FilaTurnosProps = {
    turnos: Turno[]
    llamarSiguiente: () => void
}

// El reloj vive FUERA del componente. React exige que el render sea puro:
// con los mismos turnos, pintar otra vez tiene que dar el mismo resultado.
// Date.now() rompe esa regla porque cada llamada devuelve un número distinto.
// Por eso la hora no se lee dentro de FilaTurnos; se guarda aquí y el
// componente solo consulta el último valor.
//
// La pantalla muestra minutos enteros, así que renovar el instante cada
// minuto alcanza. No es la misma constante de src/lib/fila.ts: aquella
// convierte milisegundos a minutos; esta solo marca cada cuánto late el reloj.
const MS_POR_MINUTO = 60_000

// Última lectura del reloj, en milisegundos. Empieza al cargar el módulo,
// antes de que exista el componente.
let instante = Date.now()

// React llama a esta función al montar FilaTurnos. Le pasa alCambiar para
// que avisemos cuando la hora guardada ya no sirve.
// El intervalo es el sistema externo: cada minuto actualiza `instante` y
// avisa a React, que vuelve a renderizar.
// Lo que devolvemos es la limpieza. React la ejecuta al desmontar el
// componente para que el intervalo no siga corriendo en segundo plano.
function suscribirReloj(alCambiar: () => void) {
    const id = window.setInterval(() => {
        instante = Date.now()
        alCambiar()
    }, MS_POR_MINUTO)

    return () => window.clearInterval(id)
}

// React llama a esta función durante el render para saber qué hora usar.
// Tiene que devolver el MISMO número mientras el intervalo no haya saltado.
// Si aquí pusiéramos Date.now(), cada lectura sería distinta y React
// volvería a renderizar sin parar.
function leerReloj() {
    return instante
}

export default function FilaTurnos({ turnos, llamarSiguiente }: FilaTurnosProps) {

    // useSyncExternalStore conecta el render con el reloj de afuera.
    // Primer argumento: cómo suscribirse. Segundo: cómo leer el valor actual.
    // `ahora` es el último `instante`, no una llamada nueva a Date.now().
    const ahora = useSyncExternalStore(suscribirReloj, leerReloj)

    // La espera no se guarda en el estado. Es un valor derivado: mismos
    // turnos y misma hora producen la misma espera. calcularEspera es pura;
    // la hora impura ya quedó resuelta en `ahora`.
    const espera = calcularEspera(turnos, ahora)

    // Quién está en atención también es un valor DERIVADO: no depende de la
    // posición en el array (turnos[0]), sino del estado de cada turno.
    // find devuelve undefined si nadie está atendiendo.
    const atendiendo = turnos.find((turno) => turno.estado === "atendiendo")

    // Minutos desde que empezó la atención. Si todavía no se guardó
    // inicioAtencion, no hay forma honesta de calcularlo: queda en null.
    const minTranscurridos =
        atendiendo?.inicioAtencion !== undefined
            ? Math.floor((ahora - atendiendo.inicioAtencion) / MS_POR_MINUTO)
            : null

    function handleLlamarSiguiente() {
        llamarSiguiente()
    }

    return (
        <div className="flex flex-col gap-2">
            <div className="flex gap-2 items-center">
                <Scissors className="text-primario" width={20} />
                <p className="uppercase font-bold text-xs text-primario">
                    Operación en curso
                </p>
            </div>
            {/* Sin turnos no hay fila que mostrar. Con turnos, el total y
                cada persona salen de `espera`, no de un estado aparte. */}
            {turnos.length === 0
                ? (
                    <p>La fila esta vacia, agrega un cliente para empezar</p>
                ) : (
                    <>
                        <div className="flex items-center gap-2 justify-between">
                            <p>La fila de hoy</p>
                            <Button
                                type="button"
                                onClick={handleLlamarSiguiente}
                            >
                                Llamar siguiente
                            </Button>
                        </div>
                        {/* La tarjeta solo aparece si de verdad hay alguien atendiendo. */}
                        {atendiendo && (
                            <div className="w-full border border-orange-500/10 rounded-xl p-4
                                flex items-center justify-between bg-linear-to-r from-orange-300/10 to-orange-500/0"
                            >
                                <div className="flex items-center gap-5">
                                    <div className="flex items-center justify-center rounded-full bg-orange-500/10
                                    w-14 h-14">
                                        <Scissors className="text-primario" width={20} aria-hidden="true" />
                                    </div>
                                    <div className="flex flex-col gap-0.5">
                                        <p className="text-xs text-texto uppercase">En atención ahora</p>
                                        <p className="text-lg text-texto">{atendiendo.cliente}</p>
                                        <p className="text-sm text-muted font-light">
                                            {atendiendo.servicio.nombre} · {atendiendo.servicio.duracionMin} min
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-5">
                                    <div>
                                        <p className="text-xs text-texto uppercase">Tiempo transcurrido</p>
                                        <p className="text-right text-lg font-bold">
                                            {minTranscurridos === null ? "—" : `${minTranscurridos} min`}
                                        </p>
                                    </div>
                                    <EstadoBadge estado={atendiendo.estado} />
                                </div>
                            </div>
                        )}
                        <div className="flex items-center justify-between">
                            <div>
                                <p>En espera <span className="text-primario">{turnos.length}</span></p>
                                <p className="text-sm text-muted font-light">ordenados por llegada</p>
                            </div>
                            <div className="hidden lg:flex items-center gap-3">
                                <p className="font-bold text-xs">
                                    {turnos.length} clientes
                                </p>
                                <p className="text-xs text-muted font-light">
                                    {/* calcularEspera puede dejar decimales (19.5).
                                     El redondeo se hace al mostrar, no en la función. */}
                                    {Math.round(espera.total)} min de espera total
                                </p>
                            </div>
                        </div>
                        {/* QueueList solo pinta. Recibe la fila y la espera ya calculada. */}
                        <QueueList
                            turnos={turnos}
                            espera={espera}
                        />
                    </>
                )
            }
        </div>
    )

}


