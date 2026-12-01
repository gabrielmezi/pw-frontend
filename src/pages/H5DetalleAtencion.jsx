import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Boton from "../estilo/Boton";
import AreaTexto from "../estilo/AreaTexto";
import Aviso from "../estilo/Aviso";
import Tarjeta from "../estilo/Tarjeta";
import TecnicoLayout from "../components/TecnicoLayout";
import { EtiquetaEstado, EtiquetaPrioridad } from "../components/EtiquetasTicket";
import { useAuth } from "../context/AuthContext";
import { crearComentario, getTicket, getTickets } from "../services/api";
import {
  PREFIJO_NOTA_INTERNA, antiguedad, codigoTicket, esActivo, esNotaInterna, formatearFecha,
  formatearFechaHora, formatearHora, leerCampo, textoComentario, textoEstado,
} from "../services/utilidades";

export default function H5DetalleAtencion() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const idParam = params.get("id");
  const { usuario } = useAuth();
  const caja = useRef(null);
  const [ticket, setTicket] = useState(null);
  const [delAmbiente, setDelAmbiente] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [interna, setInterna] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [errorEntrada, setErrorEntrada] = useState("");
  const [versionCaja, setVersionCaja] = useState(0);
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        // Sin ?id (menú "En atención") se abre el primer ticket en curso del técnico
        let id = idParam;
        if (!id) {
          const mios = await getTickets({ idTecnico: usuario.id });
          id = (mios.find(esActivo) ?? mios[0])?.id;
          if (!id) throw new Error("No tienes tickets asignados.");
        }
        const t = await getTicket(id);
        // Tickets del mismo ambiente (para la tarjeta Ambiente)
        const todos = t.idAmbiente ? await getTickets() : [];
        if (!activo) return;
        setTicket(t);
        setDelAmbiente(todos.filter((x) => x.idAmbiente === t.idAmbiente));
      } catch (e) {
        if (activo) setError(e.message);
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => { activo = false; };
  }, [idParam, usuario.id, recarga]);

  const tituloCaja = interna ? "NOTA INTERNA" : "COMENTARIO PÚBLICO";

  // POST /tickets/:id/comentarios
  async function guardarEntrada() {
    const texto = leerCampo(caja.current, tituloCaja);
    if (!texto) {
      setErrorEntrada("Escribe el contenido de la entrada.");
      return;
    }
    setEnviando(true);
    setErrorEntrada("");
    try {
      await crearComentario(ticket.id, {
        idUsuario: usuario.id,
        texto: interna ? `${PREFIJO_NOTA_INTERNA}${texto}` : texto,
      });
      setVersionCaja((v) => v + 1);
      setRecarga((r) => r + 1);
    } catch (e) {
      setErrorEntrada(e.message);
    } finally {
      setEnviando(false);
    }
  }

  if (!ticket) {
    return (
      <TecnicoLayout pagina="bandeja">
        {cargando ? <p className="text-[13px] text-muted">Cargando ticket…</p> : <Aviso tono="danger">{error}</Aviso>}
      </TecnicoLayout>
    );
  }

  function rolDe(idUsuario) {
    if (idUsuario === ticket.idSolicitante) return "Usuario";
    if (idUsuario === ticket.idTecnico) return "Técnico";
    return "Supervisor";
  }
  const codigo = codigoTicket(ticket);
  const finalizado = !esActivo(ticket);
  const abiertosAmbiente = delAmbiente.filter(esActivo).length;
  const ultimoCierre = delAmbiente
    .filter((x) => x.fechaCierre)
    .sort((a, b) => new Date(b.fechaCierre) - new Date(a.fechaCierre))[0];

  return (
    // Un ticket en atención resalta "En atención" en el menú lateral
    <TecnicoLayout pagina={ticket.estado === "EN_ATENCION" ? "atencion" : "bandeja"}>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[28px] leading-8 font-semibold font-mono text-primary">{codigo}</h1>
            <EtiquetaPrioridad prioridad={ticket.prioridad} />
            <EtiquetaEstado estado={ticket.estado} />
            <span className="text-xs text-danger font-semibold">
              {finalizado ? `Finalizado el ${formatearFecha(ticket.fechaCierre)}` : `Registrado hace ${antiguedad(ticket.fechaCreacion)}`}
            </span>
          </div>
            <p className="mt-2 font-semibold">{ticket.titulo} · {ticket.categoria.nombre}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
        <Boton variante="primario" disabled={finalizado} onClick={() => navigate(`/h5/cambiar-estado?id=${ticket.id}`)}>Cambiar estado</Boton>
        <Boton variante="secundario" disabled={finalizado} onClick={() => navigate(`/h5/cerrar-ticket?id=${ticket.id}`)}>Cerrar ticket</Boton>
        <Boton variante="terciario" onClick={() => navigate(`/h5/historial?id=${ticket.id}`)}>Historial</Boton>
        </div>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2.6fr)_minmax(260px,1fr)]">
        <div className="space-y-6">
          <h2 className="text-xl font-semibold mb-6">Bitácora · {ticket.comentarios.length + 1} entradas</h2>
          <div className="border-l-2 border-border pl-6 [&_article]:relative [&_article]:mb-6 [&_article]:rounded-sm [&_article]:border [&_article]:border-border [&_article]:bg-white [&_article]:p-4 [&_article]:before:absolute [&_article]:before:-left-[33px] [&_article]:before:top-5 [&_article]:before:h-3 [&_article]:before:w-3 [&_article]:before:rounded-full [&_article]:before:border-2 [&_article]:before:border-primary [&_article]:before:bg-white [&_article]:before:content-['']">
            {/* Primera entrada: la descripción con la que se registró el ticket */}
            <article>
              <h3 className="text-base font-semibold">{ticket.solicitante.nombre}</h3>
              <p className="mb-3 text-xs text-muted">
                Usuario · {formatearFechaHora(ticket.fechaCreacion)} · COMENTARIO PÚBLICO
              </p>
              <p>{ticket.descripcion}</p>
            </article>
            {ticket.comentarios.map((c) =>
              esNotaInterna(c) ? (
                <article key={c.id} className="bg-[#FBF3E2]!">
                  <h3 className="text-base font-semibold">{c.usuario.nombre}</h3>
                  <p className="mb-3 text-xs text-warning">
                    {rolDe(c.idUsuario)} · {formatearFechaHora(c.fecha)} · NOTA INTERNA · NO VISIBLE PARA EL
                    USUARIO
                  </p>
                  <p>{textoComentario(c)}</p>
                </article>
              ) : (
                <article key={c.id}>
                  <h3 className="text-base font-semibold">{c.usuario.nombre}</h3>
                  <p className="mb-3 text-xs text-muted">
                    {rolDe(c.idUsuario)} · {formatearFechaHora(c.fecha)} · COMENTARIO PÚBLICO
                  </p>
                  <p>{c.texto}</p>
                </article>
              )
            )}
          </div>
          <div ref={caja}>
          <Tarjeta titulo="Nueva entrada de bitácora">
            <div data-acciones className="flex flex-wrap items-center gap-3">
              <Boton variante={interna ? "secundario" : "primario"} onClick={() => setInterna(false)}>Comentario público</Boton>
              <Boton variante={interna ? "primario" : "secundario"} onClick={() => setInterna(true)}>Nota interna</Boton>
            </div>
            {interna ? (
              <Aviso tono="warning">
                Estás escribiendo una nota interna: solo la ve el equipo técnico y
                el supervisor.
              </Aviso>
            ) : (
              <Aviso tono="info">
                Estás escribiendo un comentario público: el usuario lo verá en el detalle de su ticket.
              </Aviso>
            )}
            <AreaTexto
              key={`${versionCaja}-${interna}`}
              titulo={tituloCaja}
              valor=""
              placeholder={interna ? "Diagnóstico, repuestos, coordinación interna…" : "Mensaje para el usuario…"}
              ayuda=""
            />
            {errorEntrada && <Aviso tono="danger">{errorEntrada}</Aviso>}
            <div data-acciones className="flex flex-wrap items-center gap-3">
              <Boton variante="primario" disabled={enviando} onClick={guardarEntrada}>
                {enviando ? "Guardando…" : interna ? "Guardar nota interna" : "Publicar comentario"}
              </Boton>
            </div>
          </Tarjeta>
          </div>
        </div>
        <aside className="space-y-6">
          <Tarjeta titulo="Datos del reporte">
            <div className="divide-y divide-border">
              <div className="flex justify-between gap-4 py-2">
                <span className="text-muted">Solicitante</span>
                <span className="font-medium">{ticket.solicitante.nombre}</span>
              </div>

              <div className="flex justify-between gap-4 py-2">
                <span className="text-muted">Correo</span>
                <span className="font-medium">{ticket.solicitante.email}</span>
              </div>

              <div className="flex justify-between gap-4 py-2">
                <span className="text-muted">Subcategoria</span>
                <span className="font-medium">{ticket.categoria.descripcion ?? "—"}</span>
              </div>

              <div className="flex justify-between gap-4 py-2">
                <span className="text-muted">Registrado</span>
                <span className="font-medium">{formatearFechaHora(ticket.fechaCreacion)}</span>
              </div>
            </div>
            <p className="bg-background rounded-sm p-3">
              «{ticket.descripcion}»
            </p>
          </Tarjeta>
          <Tarjeta titulo="Ambiente">
            <h2 className="text-xl font-semibold font-mono text-primary">{ticket.ambiente?.nombre ?? "Sin ambiente"}</h2>
            <p>{ticket.ambiente?.ubicacion ?? "—"} · Campus Monterrico</p>
            {ticket.ambiente && (
              <p>
                {abiertosAmbiente} tickets abiertos en este ambiente
                {ultimoCierre ? ` · último cierre ${formatearFecha(ultimoCierre.fechaCierre)}` : ""}
              </p>
            )}
          </Tarjeta>
          <Tarjeta titulo= "Historial reciente">
            <span>
              {ticket.historial.map((h) => `${textoEstado(h.estadoNuevo)} ${formatearHora(h.fecha)}`).join(" → ")}
              {" · "}{antiguedad(ticket.fechaCreacion)} transcurridos
            </span>
          </Tarjeta>
        </aside>
      </div>
    </TecnicoLayout>
  );
}
