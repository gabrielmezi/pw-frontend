import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Boton from "../estilo/Boton";
import AreaTexto from "../estilo/AreaTexto";
import Etiqueta from "../estilo/Etiqueta";
import Aviso from "../estilo/Aviso";
import Tarjeta from "../estilo/Tarjeta";
import Modal from "../estilo/Modal";
import Metrica from "../estilo/Metrica";
import { useAuth } from "../context/AuthContext";
import { actualizarTicket, crearComentario, getTicket } from "../services/api";
import { antiguedad, codigoTicket, esActivo, formatearFechaHora, leerCampo } from "../services/utilidades";

const TITULO_SOLUCION = "SOLUCIÓN APLICADA (OBLIGATORIA)";

export default function H5CerrarTicket() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = params.get("id");
  const { usuario } = useAuth();
  const contenedor = useRef(null);
  const [ticket, setTicket] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(id ? "" : "No se indicó el ticket. Ábrelo desde tu bandeja.");

  useEffect(() => {
    if (!id) return;
    let activo = true;
    getTicket(id)
      .then((t) => activo && setTicket(t))
      .catch((e) => activo && setError(e.message));
    return () => { activo = false; };
  }, [id]);

  async function cerrar() {
    const solucion = leerCampo(contenedor.current, TITULO_SOLUCION);
    if (!solucion) {
      setError("Describe la solución aplicada.");
      return;
    }
    setEnviando(true);
    setError("");
    try {
      // La solución queda como comentario público y el ticket pasa a CERRADO
      await crearComentario(id, { idUsuario: usuario.id, texto: `Solución aplicada: ${solucion}` });
      await actualizarTicket(id, { estado: "CERRADO", idUsuario: usuario.id });
      navigate("/h4/bandeja-tecnico");
    } catch (e) {
      setError(e.message);
      setEnviando(false);
    }
  }

  const volver = id ? `/h5/detalle-atencion?id=${id}` : "/h4/bandeja-tecnico";

  return (
    <Modal volverTo={volver} titulo={`Cerrar ${ticket ? codigoTicket(ticket) : "ticket"}`}>
      <div ref={contenedor}>
        <AreaTexto
          titulo={TITULO_SOLUCION}
          valor=""
          placeholder="Qué se hizo y cómo se verificó."
          ayuda=""
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Metrica
          titulo="TIEMPO TOTAL DE ATENCIÓN"
          valor={ticket ? antiguedad(ticket.fechaCreacion) : "…"}
          detalle={ticket ? `Registrado el ${formatearFechaHora(ticket.fechaCreacion)}` : ""}
        />
        <Tarjeta>
          <p className="text-xs text-muted font-bold">ESTADO FINAL</p>
          <Etiqueta tono="success">Cerrado</Etiqueta>
        </Tarjeta>
      </div>
      {ticket && (
        <Aviso tono="info">
          Al cerrar, {ticket.solicitante.nombre} verá la solución en su ticket y
          podrá reabrirlo dentro de 7 días.
        </Aviso>
      )}
      {ticket && !esActivo(ticket) && <Aviso tono="warning">Este ticket ya está finalizado.</Aviso>}
      {error && <Aviso tono="danger">{error}</Aviso>}
      <div data-acciones className="flex flex-wrap items-center gap-3">
        <Boton onClick={() => navigate(volver)} variante="secundario">Cancelar</Boton>
        <Boton onClick={cerrar} disabled={!ticket || !esActivo(ticket) || enviando} variante="primario">{enviando ? "Cerrando…" : "Cerrar ticket"}</Boton>
      </div>
    </Modal>
  );
}
