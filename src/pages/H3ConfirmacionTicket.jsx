import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Boton from "../estilo/Boton";
import Aviso from "../estilo/Aviso";
import UsuarioLayout from "../components/UsuarioLayout";
import { EtiquetaEstado, EtiquetaPrioridad } from "../components/EtiquetasTicket";
import { getTicket } from "../services/api";
import { HORAS_POR_PRIORIDAD, codigoTicket, formatearFecha, formatearHora, limiteAtencion } from "../services/utilidades";

// Se llega aquí desde "Registrar ticket" con ?id del ticket recién creado
export default function H3ConfirmacionTicket() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = params.get("id");
  const [ticket, setTicket] = useState(null);
  const [copiado, setCopiado] = useState(false);
  const [error, setError] = useState(id ? "" : "No se indicó el ticket registrado. Búscalo en Mis tickets.");

  useEffect(() => {
    if (!id) return;
    let activo = true;
    getTicket(id)
      .then((t) => activo && setTicket(t))
      .catch((e) => activo && setError(e.message));
    return () => { activo = false; };
  }, [id]);

  const codigo = ticket ? codigoTicket(ticket) : "";

  async function copiar() {
    try {
      await navigator.clipboard.writeText(codigo);
      setCopiado(true);
    } catch {
      setError("No se pudo copiar el código. Cópialo manualmente.");
    }
  }

  const limite = ticket ? limiteAtencion(ticket) : null;
  const horas = ticket ? HORAS_POR_PRIORIDAD[ticket.prioridad] : 0;

  return (
    <UsuarioLayout pagina="mis-tickets">
      {/* Tarjeta centrada en el área de contenido, como en el mockup 3.2 */}
      <div className="flex min-h-[70vh] items-center justify-center">
      <section className="w-full max-w-3xl space-y-5 rounded-sm border border-border bg-white px-5 py-8 text-center sm:p-8">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-sm border border-success bg-success/10 text-2xl font-semibold text-success">✓</div>
          <h2 className="text-xl font-semibold">Tu ticket quedó registrado</h2>
          <p className="text-[13px] text-muted">
            Guarda el código: con él puedes buscar el ticket desde la cabecera
            en cualquier momento.
          </p>
          {error && <Aviso tono="danger">{error}</Aviso>}
          {!ticket && !error && <p className="text-[13px] text-muted">Cargando ticket…</p>}
          {ticket && (
            <>
          <div className="mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-3 rounded-sm border border-primary bg-primary-soft px-5 py-3 text-primary">
            <span className="font-mono text-2xl font-semibold sm:text-[30px]">{codigo}</span>
            <button type="button" onClick={copiar} className="min-h-7 rounded-sm border border-primary bg-white px-2 text-xs font-medium text-primary hover:bg-primary-soft">{copiado ? "Copiado" : "Copiar"}</button>
          </div>
          <div className="grid gap-3 text-left md:grid-cols-3">
          <div className="space-y-1 rounded-sm border border-border p-3">
          <h3 className="text-[11px] font-medium text-muted">PRIORIDAD ASIGNADA</h3>
          <div data-acciones className="flex flex-wrap items-center gap-3">
            <EtiquetaPrioridad prioridad={ticket.prioridad} />
            <EtiquetaEstado estado={ticket.estado} />
          </div>
          </div>
          <div className="space-y-1 rounded-sm border border-border p-3">
          <h3 className="text-[11px] font-medium text-muted">TIEMPO DE ATENCIÓN ESPERADO</h3>
          <p>{horas} horas hábiles · antes de las {formatearHora(limite)} del {formatearFecha(limite)}</p>
          </div>
          <div className="space-y-1 rounded-sm border border-border p-3">
          <h3 className="text-[11px] font-medium text-muted">AMBIENTE</h3>
          <p className="font-mono font-medium">{ticket.ambiente?.nombre ?? "Sin ambiente"} · {ticket.categoria.nombre}</p>
          </div>
          </div>
            </>
          )}
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            {ticket && <Boton onClick={() => navigate(`/h3/detalle-ticket?id=${ticket.id}`)} variante="primario">Ver el detalle del ticket</Boton>}
            <Boton onClick={() => navigate("/h3/mis-tickets")} variante="secundario">Ir a mis tickets</Boton>
          </div>
      </section>
      </div>
    </UsuarioLayout>
  );
}
