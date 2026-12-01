import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Boton from "../estilo/Boton";
import Aviso from "../estilo/Aviso";
import UsuarioLayout from "../components/UsuarioLayout";
import { EtiquetaEstado } from "../components/EtiquetasTicket";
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
      {/* Mensaje de ticket cerrado (mockup 3.4): tarjeta compacta centrada */}
      <div className="flex min-h-[60vh] items-center justify-center">
        <section className="w-full max-w-md space-y-4 rounded-sm border border-border bg-white p-6">
          <h1 className="text-[11px] font-medium tracking-wide text-muted">TICKET CERRADO</h1>
          {error && <Aviso tono="danger">{error}</Aviso>}
          {!ticket && !error && <p className="text-[13px] text-muted">Cargando ticket…</p>}
          {ticket && (
            <>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-mono text-lg font-medium text-primary">{codigoTicket(ticket)}</h2>
                <EtiquetaEstado estado={ticket.estado} />
              </div>
              {ticket.estado === "CERRADO" ? (
                <Aviso tono="success">
                  Resuelto el {formatearFecha(ticket.fechaCierre)}{ticket.tecnico ? ` por ${ticket.tecnico.nombre}` : ""}.
                  {solucion ? ` Solución: ${solucion}` : ""}
                </Aviso>
              ) : (
                <p className="text-[13px] text-muted">Este ticket no está cerrado.</p>
              )}
              <div data-acciones className="flex flex-wrap items-center gap-3">
                {ticket.estado === "CERRADO" && (
                  <button
                    type="button"
                    onClick={() => navigate(`/h3/reabrir-ticket?id=${ticket.id}`)}
                    className="inline-flex min-h-10 items-center rounded-sm border border-danger bg-white px-4 text-[13px] font-medium text-danger transition-colors hover:bg-red-50"
                  >
                    Reabrir ticket
                  </button>
                )}
                <Boton variante="terciario" onClick={() => navigate(`/h3/detalle-ticket?id=${ticket.id}`)}>Ver detalle</Boton>
              </div>
            </>
          )}
        </section>
      </div>
    </UsuarioLayout>
  );
}
