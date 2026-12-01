import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Aviso from "../estilo/Aviso";
import Tarjeta from "../estilo/Tarjeta";
import TituloPagina from "../estilo/TituloPagina";
import TecnicoLayout from "../components/TecnicoLayout";
import { useAuth } from "../context/AuthContext";
import { getHistorial, getTicket, getTickets } from "../services/api";
import { ESTADOS, codigoTicket, esActivo, formatearDuracion, formatearFecha, formatearFechaHora, textoEstado } from "../services/utilidades";

const ROL_VISIBLE = { SOLICITANTE: "usuario", TECNICO: "técnico", ADMIN: "supervisor" };

// Color del punto / barra de cada estado (mismo tono que su Etiqueta)
const FONDO_TONO = { info: "bg-info", warning: "bg-warning", success: "bg-success", muted: "bg-muted" };
const fondoEstado = (estado) => FONDO_TONO[ESTADOS[estado]?.tono] ?? "bg-primary";

export default function H5HistorialCambios() {
  const [params] = useSearchParams();
  const idParam = params.get("id");
  const { usuario } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [ahora, setAhora] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        // Sin ?id (menú "Historial") se usa el ticket más reciente del técnico
        let id = idParam;
        if (!id) {
          const mios = await getTickets({ idTecnico: usuario.id });
          id = mios[0]?.id;
          if (!id) throw new Error("No tienes tickets asignados.");
        }
        const [t, h] = await Promise.all([getTicket(id), getHistorial(id)]);
        if (!activo) return;
        setTicket(t);
        setHistorial(h);
        setAhora(Date.now());
      } catch (e) {
        if (activo) setError(e.message);
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => { activo = false; };
  }, [idParam, usuario.id]);

  if (!ticket) {
    return (
      <TecnicoLayout pagina="historial">
        <TituloPagina titulo="Historial de cambios" descripcion=""></TituloPagina>
        {cargando ? <p className="text-[13px] text-muted">Cargando historial…</p> : <Aviso tono="danger">{error}</Aviso>}
      </TecnicoLayout>
    );
  }

  const finalizado = !esActivo(ticket);
  // Duración de cada etapa: hasta el siguiente cambio, o hasta ahora si es la etapa actual
  const etapas = historial.map((h, i) => {
    const fin = historial[i + 1] ? new Date(historial[i + 1].fecha).getTime() : finalizado ? null : ahora;
    return { ...h, duracion: fin === null ? null : fin - new Date(h.fecha).getTime(), actual: !historial[i + 1] };
  });
  // Tiempo acumulado por estado
  const porEstado = {};
  etapas.forEach((e) => {
    if (e.duracion !== null) porEstado[e.estadoNuevo] = (porEstado[e.estadoNuevo] ?? 0) + e.duracion;
  });
  const total = Object.values(porEstado).reduce((a, b) => a + b, 0);
  const mayor = Object.entries(porEstado).sort((a, b) => b[1] - a[1])[0];

  const estadoTexto = ticket.fechaCierre ? `cerrado el ${formatearFecha(ticket.fechaCierre)}` : textoEstado(ticket.estado).toLowerCase();
  const descripcion = `${ticket.titulo} · ${ticket.ambiente?.nombre ?? "sin ambiente"} · ${estadoTexto} · tiempo total ${formatearDuracion(total)}`;

  return (
    <TecnicoLayout pagina="historial">
      <p className="mb-2 text-xs text-muted">
        Mi bandeja · <span className="font-mono text-ink">{codigoTicket(ticket)}</span> · Historial de cambios
      </p>
      <TituloPagina titulo="Historial de cambios" descripcion={descripcion}></TituloPagina>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2.6fr)_minmax(260px,1fr)]">
        <section className="rounded-sm border border-border bg-white p-6">
          {etapas.length === 0 ? (
            <p className="text-[13px] text-muted">Sin cambios registrados.</p>
          ) : (
            <ol className="relative space-y-6 text-[13px]">
              {etapas.map((e, i) => (
                <li key={e.id} className="relative pl-7">
                  {/* Línea vertical que une los puntos */}
                  {i < etapas.length - 1 && <span aria-hidden="true" className="absolute left-[5px] top-4 -bottom-6 w-px bg-border" />}
                  <span aria-hidden="true" className={`absolute left-0 top-1 h-[11px] w-[11px] rounded-full ${fondoEstado(e.estadoNuevo)}`} />
                  <h3 className="font-medium text-ink">
                    {e.estadoNuevo === "ASIGNADO" && ticket.tecnico ? `Asignado a ${ticket.tecnico.nombre}` : textoEstado(e.estadoNuevo)}
                  </h3>
                  <p className="text-xs text-muted">
                    {formatearFechaHora(e.fecha)} · {e.usuario.nombre}
                    {e.idUsuario === ticket.idSolicitante ? ` (${ROL_VISIBLE.SOLICITANTE})` : e.idUsuario === ticket.idTecnico ? ` (${ROL_VISIBLE.TECNICO})` : ""}
                    {e.estadoAnterior ? ` · desde ${textoEstado(e.estadoAnterior)}` : ` · prioridad inicial ${ticket.prioridad.toLowerCase()}`}
                  </p>
                  {e.duracion !== null && (
                    <p className="text-xs text-muted">
                      {e.actual ? `En este estado desde hace ${formatearDuracion(e.duracion)}` : `Permaneció ${formatearDuracion(e.duracion)} en este estado`}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          )}
        </section>
        <aside className="space-y-6">
          <Tarjeta titulo="Tiempo por etapa">
            {total === 0 ? (
              <p className="text-[13px] text-muted">Aún no hay tiempos registrados.</p>
            ) : (
              <ul className="space-y-3 text-[13px]">
                {Object.entries(porEstado).map(([estado, ms]) => (
                  <li key={estado} className="space-y-1">
                    <div className="flex justify-between gap-3">
                      <span>{textoEstado(estado)}</span>
                      <span className="text-muted">{formatearDuracion(ms)}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-background">
                      <div className={`h-1.5 rounded-full ${fondoEstado(estado)}`} style={{ width: `${Math.max(3, Math.round((ms / total) * 100))}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Tarjeta>
          {mayor && total > 0 && (
            <Aviso tono="warning">
              El {Math.round((mayor[1] / total) * 100)} % del tiempo el ticket estuvo en estado {textoEstado(mayor[0]).toLowerCase()}.
            </Aviso>
          )}
        </aside>
      </div>
    </TecnicoLayout>
  );
}
