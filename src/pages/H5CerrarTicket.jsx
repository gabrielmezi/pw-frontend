import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Boton from "../estilo/Boton";
import AreaTexto from "../estilo/AreaTexto";
import Etiqueta from "../estilo/Etiqueta";
import Aviso from "../estilo/Aviso";
import Modal from "../estilo/Modal";
import { useAuth } from "../context/AuthContext";
import { actualizarTicket, crearComentario, getTicket } from "../services/api";
import { antiguedad, horasTicket, codigoTicket, esActivo, fueraDePlazo, leerCampo } from "../services/utilidades";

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
      // 1) PUT /tickets/:id → CERRADO (si falla, no se guarda nada más)
      await actualizarTicket(id, { estado: "CERRADO", idUsuario: usuario.id });
      // 2) La solución queda como comentario público
      try {
        await crearComentario(id, { idUsuario: usuario.id, texto: `Solución aplicada: ${solucion}` });
      } catch (e) {
        // El ticket ya quedó cerrado: se avisa en el detalle en vez de reintentar el cierre
        navigate(`/h5/detalle-atencion?id=${id}`, {
          state: { aviso: { tono: "warning", texto: `El ticket se cerró, pero no se pudo guardar la solución: ${e.message}` } },
        });
        return;
      }
      // El detalle se vuelve a cargar con el estado actualizado
      navigate(`/h5/detalle-atencion?id=${id}`, {
        state: { aviso: { tono: "success", texto: `${codigoTicket(ticket)} quedó cerrado.` } },
      });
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
        <section className="space-y-1 rounded-sm border border-border bg-white p-4">
          <p className="text-xs text-muted">TIEMPO TOTAL DE ATENCIÓN</p>
          <p className="text-2xl font-semibold">{ticket ? antiguedad(ticket.fechaCreacion) : "…"}</p>
          {ticket && (
            // Comparado con el tiempo esperado de su prioridad (2 h / 8 h / 24 h / 72 h)
            <p className={`text-[13px] ${fueraDePlazo(ticket) ? "text-danger" : "text-success"}`}>
              {fueraDePlazo(ticket) ? "Fuera" : "Dentro"} del tiempo esperado ({horasTicket(ticket)} h)
            </p>
          )}
        </section>
        <section className="space-y-2 rounded-sm border border-border bg-white p-4">
          <p className="text-xs text-muted">ESTADO FINAL</p>
          <Etiqueta tono="success">Cerrado</Etiqueta>
        </section>
      </div>
      {ticket && (
        <Aviso tono="info">
          Al cerrar, {ticket.solicitante.nombre} verá la solución en su ticket y
          podrá reabrirlo dentro de 7 días.
        </Aviso>
      )}
      {ticket && !esActivo(ticket) && <Aviso tono="warning">Este ticket ya está finalizado.</Aviso>}
      {error && <Aviso tono="danger">{error}</Aviso>}
      <div data-acciones className="flex flex-wrap items-center justify-end gap-3">
        <Boton onClick={() => navigate(volver)} variante="secundario">Cancelar</Boton>
        <Boton onClick={cerrar} disabled={!ticket || !esActivo(ticket) || enviando} variante="primario">{enviando ? "Cerrando…" : "Cerrar ticket"}</Boton>
      </div>
    </Modal>
  );
}
