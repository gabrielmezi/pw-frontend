import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Boton from "../estilo/Boton";
import Campo from "../estilo/Campo";
import AreaTexto from "../estilo/AreaTexto";
import Aviso from "../estilo/Aviso";
import Modal from "../estilo/Modal";
import { useAuth } from "../context/AuthContext";
import { actualizarTicket, crearComentario, getTicket } from "../services/api";
import { codigoTicket, formatearFecha, leerCampo, textoEstado } from "../services/utilidades";

const TITULO_MOTIVO = "MOTIVO DEL CAMBIO (OBLIGATORIO)";
const TITULO_FECHA = "FECHA ESTIMADA DE RETORNO";

// Estados a los que puede pasar el técnico y su descripción
const OPCIONES = [
  { estado: "EN_ATENCION", detalle: "empiezo a trabajar en el ticket" },
  { estado: "EN_COLA", detalle: "devolver a la cola para reasignación" },
  { estado: "CERRADO", detalle: "la falla ya no se presenta" },
];

// Transiciones permitidas desde cada estado
const TRANSICIONES = {
  ABIERTO: ["EN_ATENCION"],
  EN_COLA: ["EN_ATENCION"],
  ASIGNADO: ["EN_ATENCION", "EN_COLA"],
  EN_ATENCION: ["CERRADO", "EN_COLA"],
  CERRADO: [],
  CANCELADO: [],
};

export default function H5CambiarEstado() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = params.get("id");
  const { usuario } = useAuth();
  const contenedor = useRef(null);
  const [ticket, setTicket] = useState(null);
  const [elegido, setElegido] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(id ? "" : "No se indicó el ticket. Ábrelo desde tu bandeja.");

  useEffect(() => {
    if (!id) return;
    let activo = true;
    getTicket(id)
      .then((t) => {
        if (!activo) return;
        setTicket(t);
        setElegido(TRANSICIONES[t.estado]?.[0] ?? "");
      })
      .catch((e) => activo && setError(e.message));
    return () => { activo = false; };
  }, [id]);

  async function guardar() {
    const motivo = leerCampo(contenedor.current, TITULO_MOTIVO);
    const fecha = leerCampo(contenedor.current, TITULO_FECHA);
    if (!elegido) {
      setError("No hay transiciones disponibles desde el estado actual.");
      return;
    }
    if (!motivo) {
      setError("El motivo es obligatorio.");
      return;
    }
    setEnviando(true);
    setError("");
    try {
      // PUT /tickets/:id con el nuevo estado; al devolver a la cola se quita el técnico
      const cambios = { estado: elegido, idUsuario: usuario.id };
      if (elegido === "EN_COLA") cambios.idTecnico = null;
      await actualizarTicket(id, cambios);
      const retorno = fecha ? ` Retorno estimado: ${formatearFecha(`${fecha}T12:00:00`)}.` : "";
      await crearComentario(id, {
        idUsuario: usuario.id,
        texto: `Estado cambiado a ${textoEstado(elegido)}. Motivo: ${motivo}.${retorno}`,
      });
      // Si lo devolvió a la cola ya no está en su bandeja; si no, el detalle se recarga con el nuevo estado
      const aviso = { tono: "success", texto: `${codigoTicket(ticket)} pasó a ${textoEstado(elegido)}.` };
      navigate(elegido === "EN_COLA" ? "/h4/bandeja-tecnico" : `/h5/detalle-atencion?id=${id}`, { state: { aviso } });
    } catch (e) {
      setError(e.message);
      setEnviando(false);
    }
  }

  const volver = id ? `/h5/detalle-atencion?id=${id}` : "/h4/bandeja-tecnico";
  const permitidos = ticket ? TRANSICIONES[ticket.estado] ?? [] : [];
  const actual = ticket ? textoEstado(ticket.estado) : "…";

  return (
    <Modal volverTo={volver} titulo={`Cambiar estado de ${ticket ? codigoTicket(ticket) : "ticket"}`}>
      <p className="text-muted">
        Estado actual: {actual}. Solo se ofrecen las transiciones permitidas.
      </p>
      {OPCIONES.filter((o) => o.estado !== ticket?.estado).map((o) => {
        const texto = `${textoEstado(o.estado)} · ${o.detalle}`;
        if (!permitidos.includes(o.estado)) {
          return (
            <label key={o.estado} className="min-h-10 w-full rounded-sm border border-border bg-white px-3 py-2 text-[15px] flex gap-3 text-muted">
              <input type="radio" name="estado" disabled />
              {textoEstado(o.estado)} · no disponible desde {actual}
            </label>
          );
        }
        if (elegido === o.estado) {
          return (
            <label key={o.estado} className="rounded-sm border border-primary bg-primary-soft p-4 text-[13px] text-primary data-[tono=warning]:border-warning data-[tono=warning]:bg-[#FBF3E2] data-[tono=warning]:text-warning data-[tono=danger]:border-danger data-[tono=danger]:bg-red-50 data-[tono=danger]:text-danger data-[tono=success]:border-success data-[tono=success]:bg-green-50 data-[tono=success]:text-success flex gap-3" data-tono="warning">
              <input type="radio" name="estado" checked onChange={() => setElegido(o.estado)} />
              {texto}
            </label>
          );
        }
        return (
          <label key={o.estado} className="min-h-10 w-full rounded-sm border border-border bg-white px-3 py-2 text-[15px] text-ink flex gap-3">
            <input type="radio" name="estado" checked={false} onChange={() => setElegido(o.estado)} />
            {texto}
          </label>
        );
      })}
      <div ref={contenedor} className="grid gap-5 sm:grid-cols-2">
        <AreaTexto
          titulo={TITULO_MOTIVO}
          valor=""
          placeholder="Repuesto solicitado al almacén con guía 4471."
          ayuda=""
        />
        <Campo
          titulo={TITULO_FECHA}
          tipo="date"
          valor=""
        />
      </div>
      {error && <Aviso tono="danger">{error}</Aviso>}
      <div data-acciones className="flex flex-wrap items-center justify-end gap-3">
        <Boton onClick={() => navigate(volver)} variante="secundario">Cancelar</Boton>
        <Boton onClick={guardar} disabled={!ticket || !elegido || enviando} variante="primario">{enviando ? "Guardando…" : "Guardar estado"}</Boton>
      </div>
    </Modal>
  );
}
