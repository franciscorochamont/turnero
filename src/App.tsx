import { useState } from "react";
import Layout from "./components/Layout";
import type { NuevoTurno, Turno } from "./types";
import FormularioTurno from "./components/FormularioTurno";
import FilaTurnos from "./components/FilaTurnos";

function App() {

    const [turnos, setTurnos] = useState<Turno[]>([])

    function agregarTurnos(datos: NuevoTurno){
        setTurnos([...turnos, { 
            id: crypto.randomUUID(), // Genera un ID para el nuevo turno
            ...datos, // Agrega los datos del nuevo turno
            estado: 'pendiente'
        }])
    }

    function llamarSiguienteTurno(){
        setTurnos(prev => prev.map((turno, i) => {
            const index = prev.findIndex((turno) => turno.estado === 'pendiente')
            if(i === index) {
                return {
                    ...turno,
                    estado: 'atendiendo'
                }
            }
            if(turno.estado === 'atendiendo') {
                return {
                    ...turno,
                    estado: 'atendido'
                }
            }
            return turno
        }))
    }

    return (
        <Layout>
            <FormularioTurno 
                onAgregar={agregarTurnos}
            />
            <FilaTurnos 
                turnos={turnos}
                llamarSiguiente={llamarSiguienteTurno}
            />
        </Layout>
    )
}

export default App
