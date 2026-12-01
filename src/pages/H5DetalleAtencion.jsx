import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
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
  describirAmbiente, formatearFechaHora, formatearHora, iniciales, leerCampo, textoComentario, textoEstado, textoPlazo,
} from "../services/utilidades";

export default function H5DetalleAtencion() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const idParam = params.get("id");
  const { usuario } = useAuth();
  // Resultado de Cambiar estado / Cerrar ticket (llega en el state de la navegación)
  const { state } = useLocation();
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

  // Rol visible y color del avatar de cada autor (mismo criterio que el detalle del usuario)
  function rolDe(idUsuario) {
    if (idUsuario === ticket.idSolicitante) return { texto: "Usuario", color: "bg-accent" };
    if (idUsuario === ticket.idTecnico) return { texto: "Técnico", color: "bg-primary" };
    return { texto: "Supervisor", color: "bg-primary-dark" };
  }
  const plazo = textoPlazo(ticket);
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
            <span className={`text-xs ${finalizado ? "text-muted" : plazo.vencido ? "text-danger" : "text-danger/80"}`}>
              {finalizado ? `Finalizado el ${formatearFecha(ticket.fechaCierre)}` : plazo.texto}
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
      {state?.aviso && <div className="mb-6"><Aviso tono={state.aviso.tono}>{state.aviso.texto}</Aviso></div>}
      {finalizado && !state?.aviso && (
        <p className="-mt-3 mb-6 text-[13px] text-muted">Ticket finalizado: ya no admite cambios de estado ni cierre.</p>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2.6fr)_minmax(260px,1fr)]">
        <div className="space-y-6">
          <Tarjeta titulo={`Bitácora · ${ticket.comentarios.length + 1} entradas`}>
            <div className="space-y-3 text-[13px]">
              {/* Primera entrada: la descripción con la que se registró el ticket */}
              <EntradaBitacora
                autor={ticket.solicitante.nombre}
                rol={rolDe(ticket.idSolicitante)}
                fecha={ticket.fechaCreacion}
                texto={ticket.descripcion}
              />
              {ticket.comentarios.map((c) => (
                <EntradaBitacora
                  key={c.id}
                  autor={c.usuario.nombre}
                  rol={rolDe(c.idUsuario)}
                  fecha={c.fecha}
                  texto={esNotaInterna(c) ? textoComentario(c) : c.texto}
                  interna={esNotaInterna(c)}
                />
              ))}
            </div>
            {/* Nueva entrada: el recuadro toma el color de la nota interna cuando corresponde */}
            <div
              ref={caja}
              className={`space-y-3 rounded-sm border p-4 ${interna ? "border-warning bg-[#FBF3E2]" : "border-border bg-white"}`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setInterna(false)}
                  className={`min-h-8 rounded-sm border px-3 text-xs font-medium ${interna ? "border-border bg-white text-muted hover:bg-gray-100" : "border-primary bg-primary text-white"}`}
                >
                  Comentario público
                </button>
                <button
                  type="button"
                  onClick={() => setInterna(true)}
                  className={`min-h-8 rounded-sm border px-3 text-xs font-medium ${interna ? "border-warning bg-warning text-white" : "border-border bg-white text-muted hover:bg-gray-100"}`}
                >
                  Nota interna
                </button>
                <span className={`text-xs ${interna ? "text-warning" : "text-muted"}`}>
                  {interna
                    ? "Estás escribiendo una nota interna: solo la ve el equipo técnico y el supervisor."
                    : "Estás escribiendo un comentario público: el usuario lo verá en el detalle de su ticket."}
                </span>
              </div>
              <AreaTexto
                key={`${versionCaja}-${interna}`}
                titulo={tituloCaja}
                valor=""
                placeholder={interna ? "Diagnóstico, repuestos, coordinación interna…" : "Mensaje para el usuario…"}
                ayuda=""
              />
              {errorEntrada && <Aviso tono="danger">{errorEntrada}</Aviso>}
              <button
                type="button"
                disabled={enviando}
                onClick={guardarEntrada}
                className={`inline-flex min-h-10 items-center rounded-sm border px-4 text-[13px] font-medium text-white transition-colors disabled:opacity-60 ${interna ? "border-warning bg-warning hover:bg-[#9a6519]" : "border-primary bg-primary hover:bg-primary-dark"}`}
              >
                {enviando ? "Guardando…" : interna ? "Guardar nota interna" : "Publicar comentario"}
              </button>
            </div>
          </Tarjeta>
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
            <p className="text-[13px] text-muted">{describirAmbiente(ticket.ambiente, { conCapacidad: true, conSede: true }) || "—"}</p>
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

// Entrada de la bitácora: avatar con iniciales, autor, rol · fecha y la etiqueta de visibilidad
function EntradaBitacora({ autor, rol, fecha, texto, interna = false }) {
  return (
    <article className={`rounded-sm border p-4 ${interna ? "border-warning bg-[#FBF3E2]" : "border-border bg-white"}`}>
      <header className="mb-2 flex flex-wrap items-center gap-2">
        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-sm ${rol.color} text-[11px] font-semibold text-white`}>
          {iniciales(autor)}
        </span>
        <h3 className="font-medium">{autor}</h3>
        <p className="text-xs text-muted">{rol.texto} · {formatearFechaHora(fecha)}</p>
        <span className={`ml-auto text-[10px] font-medium tracking-wide ${interna ? "text-warning" : "text-info"}`}>
          {interna ? "NOTA INTERNA · NO VISIBLE PARA EL USUARIO" : "COMENTARIO PÚBLICO"}
        </span>
      </header>
      <p>{texto}</p>
    </article>
  );
}
