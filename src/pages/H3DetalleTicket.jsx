import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Boton from "../estilo/Boton";
import AreaTexto from "../estilo/AreaTexto";
import Aviso from "../estilo/Aviso";
import Tarjeta from "../estilo/Tarjeta";
import UsuarioLayout from "../components/UsuarioLayout";
import { EtiquetaEstado, EtiquetaPrioridad } from "../components/EtiquetasTicket";
import { useAuth } from "../context/AuthContext";
import { crearComentario, getHistorial, getTicket } from "../services/api";
import {
  codigoTicket, esActivo, esNotaInterna, formatearFechaHora, formatearHora, iniciales, leerCampo, limiteAtencion, textoEstado,
} from "../services/utilidades";

const TITULO_COMENTARIO = "AGREGAR INFORMACIÓN";

export default function H3DetalleTicket() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = params.get("id");
  const { usuario } = useAuth();
  const caja = useRef(null);
  const [ticket, setTicket] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(id ? "" : "No se indicó el ticket. Ábrelo desde Mis tickets.");
  const [errorComentario, setErrorComentario] = useState("");
  const [enviando, setEnviando] = useState(false);
  // Al cambiar, el AreaTexto (no controlado) se vuelve a montar vacío
  const [versionCaja, setVersionCaja] = useState(0);
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    if (!id) return;
    let activo = true;
    async function cargar() {
      try {
        const [t, h] = await Promise.all([getTicket(id), getHistorial(id)]);
        if (!activo) return;
        setTicket(t);
        setHistorial(h);
      } catch (e) {
        if (activo) setError(e.message);
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => { activo = false; };
  }, [id, recarga]);

  async function enviarComentario() {
    const texto = leerCampo(caja.current, TITULO_COMENTARIO);
    if (!texto) {
      setErrorComentario("Escribe un comentario antes de enviarlo.");
      return;
    }
    setEnviando(true);
    setErrorComentario("");
    try {
      await crearComentario(id, { idUsuario: usuario.id, texto });
      setVersionCaja((v) => v + 1);
      setRecarga((r) => r + 1);
    } catch (e) {
      setErrorComentario(e.message);
    } finally {
      setEnviando(false);
    }
  }

  if (!ticket) {
    return (
      <UsuarioLayout pagina="mis-tickets">
        {cargando && id ? <p className="text-[13px] text-muted">Cargando ticket…</p> : <Aviso tono="danger">{error}</Aviso>}
      </UsuarioLayout>
    );
  }

  // Rol de quien escribe, deducido del propio ticket
  function rolDe(idUsuario) {
    if (idUsuario === ticket.idSolicitante) return { texto: "Usuario", color: "bg-accent" };
    if (idUsuario === ticket.idTecnico) return { texto: "Técnico", color: "bg-primary" };
    return { texto: "Supervisor", color: "bg-primary-dark" };
  }
  // Las notas internas del equipo técnico no se muestran al solicitante
  const comentarios = ticket.comentarios.filter((c) => !esNotaInterna(c));
  const codigo = codigoTicket(ticket);
  const esDueno = usuario.id === ticket.idSolicitante || usuario.rol === "ADMIN";
  const finalizado = ticket.estado === "CERRADO" || ticket.estado === "CANCELADO";

  return (
    <UsuarioLayout pagina="mis-tickets">
      <p className="mb-2 text-xs text-muted">
        Mis tickets · <span className="font-mono text-ink">{codigo}</span>
      </p>
      <header className="mb-5">
        <div className="flex flex-wrap items-center gap-4">
          <h1 className="font-mono text-[28px] leading-8 font-semibold text-primary">{codigo}</h1>
          <EtiquetaPrioridad prioridad={ticket.prioridad} />
          <EtiquetaEstado estado={ticket.estado} />
          <div data-acciones className="ml-auto flex flex-wrap items-center gap-3">
            <Boton onClick={() => caja.current?.scrollIntoView({ behavior: "smooth" })} variante="secundario">Agregar información</Boton>
            {esDueno && esActivo(ticket) && (
              <Boton onClick={() => navigate(`/h3/cancelar-ticket?id=${ticket.id}`)} variante="peligro">Cancelar ticket</Boton>
            )}
            {esDueno && ticket.estado === "CERRADO" && (
              <Boton onClick={() => navigate(`/h3/reabrir-ticket?id=${ticket.id}`)} variante="peligro">Reabrir ticket</Boton>
            )}
          </div>
        </div>
        <h2 className="mt-5 text-lg font-semibold">{ticket.titulo}</h2>
      </header>

      <div className="flex flex-col items-start gap-6 lg:flex-row">
        <div className="w-full min-w-0 lg:flex-1">
          <Tarjeta titulo="Bitácora de la atención">
            {/* Bitácora con los comentarios del API (sin notas internas) */}
            <div className="flex flex-col gap-3 text-sm">
              <article className="rounded-sm border border-border bg-white p-4">
                <header className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-accent text-xs font-semibold text-white">{iniciales(ticket.solicitante.nombre)}</span>
                  <h3 className="text-sm font-medium">{ticket.solicitante.nombre}</h3>
                  <p className="text-xs text-muted">Usuario · {formatearFechaHora(ticket.fechaCreacion)}</p>
                </header>
                <p>{ticket.descripcion}</p>
              </article>
              {comentarios.map((c) => {
                const rol = rolDe(c.idUsuario);
                return (
                  <article key={c.id} className="rounded-sm border border-border bg-white p-4">
                    <header className="mb-2 flex flex-wrap items-center gap-2">
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-sm ${rol.color} text-xs font-semibold text-white`}>{iniciales(c.usuario.nombre)}</span>
                      <h3 className="text-sm font-medium">{c.usuario.nombre}</h3>
                      <p className="text-xs text-muted">{rol.texto} · {formatearFechaHora(c.fecha)}</p>
                    </header>
                    <p>{c.texto}</p>
                  </article>
                );
              })}
            </div>
            <div id="agregar-informacion" ref={caja} className="mt-4 border-t border-border pt-4">
              <AreaTexto
                key={versionCaja}
                titulo={TITULO_COMENTARIO}
                placeholder="Escribe aquí si tienes un dato nuevo que ayude al técnico..."
              />
              {errorComentario && <Aviso tono="danger">{errorComentario}</Aviso>}
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <Boton onClick={enviarComentario} disabled={enviando} variante="primario">{enviando ? "Enviando…" : "Enviar comentario"}</Boton>
                <p className="text-xs text-muted">Las notas internas del equipo técnico no se muestran aquí.</p>
              </div>
            </div>
          </Tarjeta>
        </div>

        <aside className="flex w-full shrink-0 flex-col gap-4 lg:w-80 xl:w-96">
          <Tarjeta titulo="Datos del reporte">
            <dl className="text-sm">
              <div className="flex justify-between gap-3 border-b border-border py-2">
                <dt className="shrink-0 text-muted">Categoría</dt>
                <dd className="text-right">{ticket.categoria.nombre}</dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-border py-2">
                <dt className="shrink-0 text-muted">Subcategoría</dt>
                <dd className="text-right">{ticket.categoria.descripcion ?? "—"}</dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-border py-2">
                <dt className="shrink-0 text-muted">Ambiente</dt>
                <dd className="text-right font-mono font-medium">{ticket.ambiente?.nombre ?? "—"}</dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-border py-2">
                <dt className="shrink-0 text-muted">Registrado</dt>
                <dd className="text-right">{formatearFechaHora(ticket.fechaCreacion)}</dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-border py-2">
                <dt className="shrink-0 text-muted">Técnico asignado</dt>
                <dd className="text-right">{ticket.tecnico?.nombre ?? "Sin asignar"}</dd>
              </div>
              <div className="flex justify-between gap-3 pt-2">
                <dt className="shrink-0 text-muted">{ticket.fechaCierre ? "Cerrado" : "Atención esperada"}</dt>
                <dd className="text-right">{ticket.fechaCierre ? formatearFechaHora(ticket.fechaCierre) : `Antes de ${formatearHora(limiteAtencion(ticket))}`}</dd>
              </div>
            </dl>
          </Tarjeta>

          <Tarjeta titulo="Línea de tiempo">
            <ol className="flex flex-col gap-3 text-sm">
              {historial.map((h, i) => {
                const actual = i === historial.length - 1 && !finalizado;
                return (
                  <li key={h.id} className="flex items-start gap-3">
                    <span className={`mt-1 h-3 w-3 shrink-0 rounded-full ${actual ? "bg-warning" : "bg-success"}`} />
                    <div>
                      <p>{textoEstado(h.estadoNuevo)}</p>
                      <p className="text-xs text-muted">
                        {formatearFechaHora(h.fecha)} · {h.idUsuario === usuario.id ? "registrado por ti" : h.usuario.nombre}
                      </p>
                    </div>
                  </li>
                );
              })}
              {!finalizado && (
                <li className="flex items-start gap-3 text-muted">
                  <span className="mt-1 h-3 w-3 shrink-0 rounded-full bg-border" />
                  <div>
                    <p>Cerrado</p>
                    <p className="text-xs">Pendiente</p>
                  </div>
                </li>
              )}
            </ol>
          </Tarjeta>
        </aside>
      </div>
    </UsuarioLayout>
  );
}
