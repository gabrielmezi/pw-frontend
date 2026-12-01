import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Boton from "../estilo/Boton";
import Etiqueta from "../estilo/Etiqueta";
import AreaTexto from "../estilo/AreaTexto";
import Aviso from "../estilo/Aviso";
import Modal from "../estilo/Modal";
import { EtiquetaPrioridad } from "../components/EtiquetasTicket";
import { useAuth } from "../context/AuthContext";
import { actualizarTicket, crearComentario, getTicket } from "../services/api";
import { PRIORIDADES, codigoTicket, leerCampo } from "../services/utilidades";

const TITULO_MOTIVO = "MOTIVO (OBLIGATORIO)";

export default function H4CambiarPrioridad() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = params.get("id");
  const { usuario } = useAuth();
  const contenedor = useRef(null);
  const [ticket, setTicket] = useState(null);
  const [nueva, setNueva] = useState("CRITICA");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(id ? "" : "No se indicó el ticket. Selecciónalo en la cola.");

  useEffect(() => {
    if (!id) return;
    let activo = true;
    getTicket(id)
      .then((t) => {
        if (!activo) return;
        setTicket(t);
        // Se propone la prioridad inmediatamente superior
        const claves = Object.keys(PRIORIDADES);
        const i = claves.indexOf(t.prioridad);
        setNueva(claves[Math.max(0, i - 1)]);
      })
      .catch((e) => activo && setError(e.message));
    return () => { activo = false; };
  }, [id]);

  async function guardar() {
    const motivo = leerCampo(contenedor.current, TITULO_MOTIVO);
    if (!motivo) {
      setError("El motivo es obligatorio.");
      return;
    }
    if (nueva === ticket.prioridad) {
      setError("Elige una prioridad distinta a la actual.");
      return;
    }
    setEnviando(true);
    setError("");
    try {
      // PUT /tickets/:id con la nueva prioridad; el motivo queda en la bitácora
      await actualizarTicket(id, { prioridad: nueva, idUsuario: usuario.id });
      await crearComentario(id, {
        idUsuario: usuario.id,
        texto: `Prioridad cambiada de ${PRIORIDADES[ticket.prioridad].texto} a ${PRIORIDADES[nueva].texto}. Motivo: ${motivo}`,
      });
      navigate("/h4/cola");
    } catch (e) {
      setError(e.message);
      setEnviando(false);
    }
  }

  const sube = ticket && PRIORIDADES[nueva].orden < PRIORIDADES[ticket.prioridad].orden;

  return (
    <Modal volverTo="/h4/cola" titulo={`Cambiar prioridad${ticket ? ` · ${codigoTicket(ticket)}` : ""}`}>
      <div data-acciones className="flex flex-wrap items-center gap-3">
        <div>
          <p className="mb-2 text-xs text-muted">ACTUAL</p>
          {ticket ? <EtiquetaPrioridad prioridad={ticket.prioridad} /> : <Etiqueta tono="muted">…</Etiqueta>}
        </div>
        <span>→</span>
        <div>
          <p className="mb-2 text-xs text-muted">NUEVA</p>
          {/* Opciones: la elegida conserva su color, las demás se muestran en gris */}
          {Object.entries(PRIORIDADES).map(([clave, info]) => (
            <button key={clave} type="button" onClick={() => setNueva(clave)} aria-pressed={nueva === clave}>
              <Etiqueta tono={nueva === clave ? info.tono : "muted"}>{info.texto}</Etiqueta>{" "}
            </button>
          ))}
        </div>
      </div>
      <div ref={contenedor}>
        <AreaTexto
          titulo={TITULO_MOTIVO}
          valor=""
          placeholder="Explica por qué cambia la prioridad."
          ayuda=""
        />
      </div>
      {ticket && nueva !== ticket.prioridad && (
        <Aviso tono="warning">
          El ticket {sube ? "subirá" : "bajará"} en la cola: pasará de prioridad {PRIORIDADES[ticket.prioridad].texto.toLowerCase()} a {PRIORIDADES[nueva].texto.toLowerCase()}.
        </Aviso>
      )}
      {error && <Aviso tono="danger">{error}</Aviso>}
      <div data-acciones className="flex flex-wrap items-center justify-end gap-3">
        <Boton onClick={() => navigate("/h4/cola")} variante="secundario">Cancelar</Boton>
        <Boton onClick={guardar} disabled={!ticket || enviando} variante="primario">{enviando ? "Guardando…" : "Guardar prioridad"}</Boton>
      </div>
    </Modal>
  );
}
