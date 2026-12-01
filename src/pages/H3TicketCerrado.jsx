import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import UsuarioLayout from "../components/UsuarioLayout";
import { getTicket } from "../services/api";
import { codigoTicket, formatearFecha } from "../services/utilidades";

// H5CerrarTicket guarda la solución como comentario con este prefijo
const PREFIJO_SOLUCION = "Solución aplicada: ";

// Resumen de un ticket cerrado (?id): quién lo resolvió y con qué solución
export default function H3TicketCerrado() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = params.get("id");
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState(id ? "" : "No se indicó el ticket. Ábrelo desde Mis tickets.");

  useEffect(() => {
    if (!id) return;
    let activo = true;
    getTicket(id)
      .then((t) => activo && setTicket(t))
      .catch((e) => activo && setError(e.message));
    return () => { activo = false; };
  }, [id]);

  // Última solución registrada en la bitácora
  const solucion = ticket?.comentarios
    .filter((c) => c.texto.startsWith(PREFIJO_SOLUCION))
    .at(-1)
    ?.texto.slice(PREFIJO_SOLUCION.length);

  return (
    <UsuarioLayout pagina="mis-tickets">
      <section className="min-h-[502px] w-full max-w-[380px] border border-border bg-white p-5">
          <h1 className="mb-3 text-sm font-medium text-muted">
            TICKET CERRADO
          </h1>
          {error && <p className="text-danger">{error}</p>}
          {!ticket && !error && <p className="text-muted">Cargando ticket…</p>}
          {ticket && (
            <>
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <h2 className="font-mono text-lg font-medium text-primary">{codigoTicket(ticket)}</h2>
            {ticket.estado === "CERRADO" && (
              <span className="rounded-sm border border-success bg-[#E8F2EB] px-2 py-0.5 text-base text-success">Cerrado</span>
            )}
          </div>
          {ticket.estado === "CERRADO" ? (
            <div className="mb-2.5 rounded-sm border border-success bg-[#E8F2EB] px-4 py-3 text-lg leading-[25px] text-success">
              Resuelto el {formatearFecha(ticket.fechaCierre)}{ticket.tecnico ? ` por ${ticket.tecnico.nombre}` : ""}.
              {solucion ? ` Solución: ${solucion}` : ""}
            </div>
          ) : (
            <p className="mb-2.5 text-muted">Este ticket no está cerrado.</p>
          )}
          {ticket.estado === "CERRADO" && (
            <div className="grid">
              <button type="button" onClick={() => navigate(`/h3/reabrir-ticket?id=${ticket.id}`)} className="enabled:hover:bg-red-50 rounded-sm border border-danger bg-white px-4 py-2 text-left text-lg font-medium leading-[25px] text-danger transition">
                Reabrir<br />ticket
              </button>
            </div>
          )}
            </>
          )}
      </section>
    </UsuarioLayout>
  );
}
