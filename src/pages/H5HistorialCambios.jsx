import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Aviso from "../estilo/Aviso";
import Tarjeta from "../estilo/Tarjeta";
import TituloPagina from "../estilo/TituloPagina";
import TecnicoLayout from "../components/TecnicoLayout";
import { useAuth } from "../context/AuthContext";
import { getHistorial, getTicket, getTickets } from "../services/api";
import { esActivo, formatearDuracion, formatearFecha, formatearFechaHora, textoEstado } from "../services/utilidades";

const ROL_VISIBLE = { SOLICITANTE: "usuario", TECNICO: "técnico", ADMIN: "supervisor" };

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
      <TituloPagina
        titulo="Historial de cambios"
        descripcion={descripcion}
      ></TituloPagina>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2.6fr)_minmax(260px,1fr)]">
        <div className="space-y-6">
          <div className="border-l-2 border-border pl-6 [&_article]:relative [&_article]:mb-6 [&_article]:rounded-sm [&_article]:border [&_article]:border-border [&_article]:bg-white [&_article]:p-4 [&_article]:before:absolute [&_article]:before:-left-[33px] [&_article]:before:top-5 [&_article]:before:h-3 [&_article]:before:w-3 [&_article]:before:rounded-full [&_article]:before:border-2 [&_article]:before:border-primary [&_article]:before:bg-white [&_article]:before:content-['']">
            {etapas.length === 0 && (
              <article>
                <h3 className="text-base font-semibold">Sin cambios registrados</h3>
              </article>
            )}
            {etapas.map((e) => (
              <article key={e.id}>
                <h3 className="text-base font-semibold">
                  {e.estadoNuevo === "ASIGNADO" && ticket.tecnico ? `Asignado a ${ticket.tecnico.nombre}` : textoEstado(e.estadoNuevo)}
                </h3>
                <p>
                  {formatearFechaHora(e.fecha)} · {e.usuario.nombre}
                  {e.idUsuario === ticket.idSolicitante ? ` (${ROL_VISIBLE.SOLICITANTE})` : e.idUsuario === ticket.idTecnico ? ` (${ROL_VISIBLE.TECNICO})` : ""}
                  {e.estadoAnterior ? ` · desde ${textoEstado(e.estadoAnterior)}` : ` · prioridad inicial ${ticket.prioridad.toLowerCase()}`}
                </p>
                <p className="mt-2 text-xs text-muted">
                  {e.duracion === null ? "" : e.actual ? `En este estado desde hace ${formatearDuracion(e.duracion)}` : `Permaneció ${formatearDuracion(e.duracion)} en este estado`}
                </p>
              </article>
            ))}
          </div>
        </div>
        <aside className="space-y-6">
          <Tarjeta titulo="Tiempo por etapa">
            {Object.entries(porEstado).map(([estado, ms]) => (
              <p key={estado}>
                {textoEstado(estado)} <strong>{formatearDuracion(ms)}</strong>
              </p>
            ))}
          </Tarjeta>
          {mayor && total > 0 && (
            <Aviso tono="info">
              El {Math.round((mayor[1] / total) * 100)} % del tiempo el ticket estuvo en estado {textoEstado(mayor[0]).toLowerCase()}.
            </Aviso>
          )}
        </aside>
      </div>
    </TecnicoLayout>
  );
}
