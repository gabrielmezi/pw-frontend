import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Boton from "../estilo/Boton";
import Aviso from "../estilo/Aviso";
import Modal from "../estilo/Modal";
import AreaTexto from "../estilo/AreaTexto";
import { useAuth } from "../context/AuthContext";
import { crearComentario, getTicket, reabrirTicket } from "../services/api";
import { codigoTicket, formatearFecha, leerCampo } from "../services/utilidades";

const TITULO_MOTIVO = "MOTIVO (OBLIGATORIO)";
const DIAS_PARA_REABRIR = 7;

export default function H3ReabrirTicket() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = params.get("id");
  const { usuario } = useAuth();
  const contenedor = useRef(null);
  const [ticket, setTicket] = useState(null);
  const [ahora, setAhora] = useState(0);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(id ? "" : "No se indicó el ticket a reabrir.");

  useEffect(() => {
    if (!id) return;
    let activo = true;
    getTicket(id)
      .then((t) => {
        if (!activo) return;
        setTicket(t);
        setAhora(Date.now());
      })
      .catch((e) => activo && setError(e.message));
    return () => { activo = false; };
  }, [id]);

  // Plazo: hasta 7 días después del cierre
  const limite = ticket?.fechaCierre
    ? new Date(new Date(ticket.fechaCierre).getTime() + DIAS_PARA_REABRIR * 24 * 60 * 60 * 1000)
    : null;
  const enPlazo = ticket?.estado === "CERRADO" && limite && limite.getTime() >= ahora;

  async function reabrir() {
    const motivo = leerCampo(contenedor.current, TITULO_MOTIVO);
    if (!motivo) {
      setError("El motivo es obligatorio.");
      return;
    }
    setEnviando(true);
    setError("");
    try {
      // PUT /tickets/:id con estado ABIERTO y el motivo como comentario en la bitácora
      await reabrirTicket(id, usuario.id);
      await crearComentario(id, { idUsuario: usuario.id, texto: `Ticket reabierto. Motivo: ${motivo}` });
      navigate(`/h3/detalle-ticket?id=${id}`);
    } catch (e) {
      setError(e.message);
      setEnviando(false);
    }
  }

  const volver = id ? `/h3/detalle-ticket?id=${id}` : "/h3/mis-tickets";

  return (
    <Modal volverTo={volver} titulo={`Reabrir ${ticket ? codigoTicket(ticket) : "ticket"}`} compacto>
      <p className="text-lg text-muted">
        {ticket && ticket.estado !== "CERRADO"
          ? "Solo se pueden reabrir tickets cerrados."
          : `Se admite reabrir hasta ${DIAS_PARA_REABRIR} días después del cierre.${limite ? ` Plazo ${enPlazo ? "vigente" : "vencido"} hasta el ${formatearFecha(limite)}.` : ""}`}
      </p>
      <div ref={contenedor}>
        <AreaTexto
          titulo={TITULO_MOTIVO}
          valor=""
          placeholder="Explica por qué la falla persiste."
          ayuda="El ticket volverá al estado Abierto y regresará a la cola con su prioridad original."
          obligatorio
        />
      </div>
      {error && <Aviso tono="danger">{error}</Aviso>}
      <div className="flex flex-wrap justify-end gap-3">
        <Boton onClick={() => navigate(volver)} variante="secundario">Cancelar</Boton>
        <Boton onClick={reabrir} disabled={!enPlazo || enviando} variante="peligro">{enviando ? "Reabriendo…" : "Reabrir ticket"}</Boton>
      </div>
    </Modal>
  );
}
