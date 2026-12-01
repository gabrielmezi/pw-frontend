import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Boton from "../estilo/Boton";
import Selector from "../estilo/Selector";
import BotonFiltro from "../estilo/BotonFiltro";
import Etiqueta from "../estilo/Etiqueta";
import Aviso from "../estilo/Aviso";
import Tabla from "../estilo/Tabla";
import TituloPagina from "../estilo/TituloPagina";
import TecnicoLayout from "../components/TecnicoLayout";
import { EtiquetaEstado, EtiquetaPrioridad } from "../components/EtiquetasTicket";
import H4BandejaVacia from "./H4BandejaVacia";
import { useAuth } from "../context/AuthContext";
import { getCategorias, getTickets } from "../services/api";
import { PRIORIDADES, antiguedad, codigoTicket, esActivo, esHoy, formatearFecha, fueraDePlazo, textoPlazo, tituloDelCampo } from "../services/utilidades";

export default function H4BandejaTecnico() {
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  // Filtro en la URL (?filtro=atencion|resueltos|criticos|plazo|hoy): lo usan también
  // los accesos "En atención" y "Resueltos hoy" del menú lateral
  const [params, setParams] = useSearchParams();
  const filtro = params.get("filtro") ?? "todos";
  function setFiltro(valor) {
    setParams(valor === "todos" ? {} : { filtro: valor }, { replace: true });
  }
  const [orden, setOrden] = useState("Prioridad y plazo");

  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        // GET /tickets?idTecnico=X + categorías en las que está habilitado
        const [t, c] = await Promise.all([getTickets({ idTecnico: usuario.id }), getCategorias()]);
        if (!activo) return;
        setTickets(t);
        setEspecialidades(c.filter((cat) => cat.tecnicos.some((tc) => tc.idUsuario === usuario.id)).map((cat) => cat.nombre));
      } catch (e) {
        if (activo) setError(e.message);
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => { activo = false; };
  }, [usuario.id]);

  // Estado vacío: pantalla "bandeja vacía" de la maqueta
  if (!cargando && !error && tickets.length === 0) return <H4BandejaVacia />;

  const criticos = tickets.filter((t) => t.prioridad === "CRITICA" && esActivo(t));
  const deHoy = tickets.filter((t) => esHoy(t.fechaCreacion));
  const enAtencion = tickets.filter((t) => t.estado === "EN_ATENCION");
  // Cerrados hoy: estado CERRADO y fechaCierre de hoy (mismo criterio que el contador del menú)
  const resueltosHoy = tickets.filter((t) => t.estado === "CERRADO" && esHoy(t.fechaCierre));
  // En curso y pasado su tiempo esperado según la prioridad (2 h / 8 h / 24 h / 72 h)
  const atrasados = tickets.filter(fueraDePlazo);
  const cuenta = (...estados) => tickets.filter((t) => estados.includes(t.estado)).length;

  const porFiltro = { criticos, hoy: deHoy, plazo: atrasados, atencion: enAtencion, resueltos: resueltosHoy };
  const visibles = (porFiltro[filtro] ?? tickets)
    .slice()
    .sort((a, b) =>
      orden === "Antigüedad"
        ? new Date(a.fechaCreacion) - new Date(b.fechaCreacion)
        // Prioridad y plazo: primero los activos, luego por prioridad y antigüedad
        : Number(esActivo(b)) - Number(esActivo(a)) ||
          PRIORIDADES[a.prioridad].orden - PRIORIDADES[b.prioridad].orden ||
          new Date(a.fechaCreacion) - new Date(b.fechaCreacion)
    );

  // Columna PLAZO: vence en / vencido hace (en rojo) o la fecha de cierre
  function plazo(t) {
    if (t.estado === "CERRADO") return <span className="text-muted">Cerrado el {formatearFecha(t.fechaCierre)}</span>;
    if (t.estado === "CANCELADO") return <span className="text-muted">Cancelado</span>;
    const p = textoPlazo(t);
    return <span className={p.vencido ? "text-danger" : "text-muted"}>{p.texto}</span>;
  }

  return (
    // El menú lateral marca "En atención" / "Resueltos hoy" cuando ese filtro está activo
    <TecnicoLayout pagina={filtro === "atencion" ? "atencion" : filtro === "resueltos" ? "resueltos" : "bandeja"}>
      <TituloPagina
        titulo="Mi bandeja"
        descripcion={`${usuario.nombre} · ${especialidades.join(" y ") || "sin categorías"} · ${tickets.length} tickets asignados`}
      >
        <Etiqueta tono="info">Asignados {cuenta("ASIGNADO", "ABIERTO", "EN_COLA")}</Etiqueta>
        <Etiqueta tono="warning">En atención {cuenta("EN_ATENCION")}</Etiqueta>
        <Etiqueta tono="muted">Cancelados {cuenta("CANCELADO")}</Etiqueta>
        <Etiqueta tono="success">Resueltos {cuenta("CERRADO")}</Etiqueta>
      </TituloPagina>
      <div
        className="mb-4 flex flex-wrap items-end gap-3"
        onChange={(e) => tituloDelCampo(e.target) === "Orden" && setOrden(e.target.value)}
      >
        <div className="flex flex-wrap items-center gap-2">
          <BotonFiltro activo={filtro === "todos"} onClick={() => setFiltro("todos")}>Todos ({tickets.length})</BotonFiltro>
          <BotonFiltro activo={filtro === "atencion"} onClick={() => setFiltro("atencion")}>En atención ({enAtencion.length})</BotonFiltro>
          <BotonFiltro activo={filtro === "criticos"} onClick={() => setFiltro("criticos")}>Solo críticos ({criticos.length})</BotonFiltro>
          <BotonFiltro activo={filtro === "plazo"} onClick={() => setFiltro("plazo")}>Fuera de plazo ({atrasados.length})</BotonFiltro>
          <BotonFiltro activo={filtro === "hoy"} onClick={() => setFiltro("hoy")}>Hoy ({deHoy.length})</BotonFiltro>
          <BotonFiltro activo={filtro === "resueltos"} onClick={() => setFiltro("resueltos")}>Resueltos hoy ({resueltosHoy.length})</BotonFiltro>
        </div>
        <div className="ml-auto"><Selector titulo="Orden">
          <option>Prioridad y plazo</option>
          <option>Antigüedad</option>
        </Selector></div>
      </div>
      <Tabla prioridades titulo="Listado">
        <thead>
          <tr>
            <th scope="col">CÓDIGO</th>
            <th scope="col">ASUNTO</th>
            <th scope="col">CATEGORÍA</th>
            <th scope="col">AMBIENTE</th>
            <th scope="col">SOLICITANTE</th>
            <th scope="col">PRIORIDAD</th>
            <th scope="col">ESTADO</th>
            <th scope="col">PLAZO</th>
            <th scope="col">ACCIÓN</th>
          </tr>
        </thead>
        <tbody>
          {cargando && (
            <tr><td colSpan={9} className="text-muted">Cargando bandeja…</td></tr>
          )}
          {error && (
            <tr><td colSpan={9} className="text-danger">{error}</td></tr>
          )}
          {!cargando && !error && visibles.length === 0 && (
            <tr><td colSpan={9} className="text-muted">No hay tickets para este filtro.</td></tr>
          )}
          {visibles.map((t) => (
            <tr key={t.id}>
              <td>
                <span className="whitespace-nowrap font-mono text-xs text-primary">
                  {codigoTicket(t)}
                </span>
              </td>
              <td>{t.titulo}</td>
              <td className="text-muted">{t.categoria?.nombre}</td>
              <td className="font-mono">{t.ambiente?.nombre ?? "—"}</td>
              <td>{t.solicitante?.nombre}</td>
              <td>
                <EtiquetaPrioridad prioridad={t.prioridad} />
              </td>
              <td>
                <EtiquetaEstado estado={t.estado} />
              </td>
              <td>{plazo(t)}</td>
              <td>
                <Boton variante="terciario" onClick={() => navigate(`/h5/detalle-atencion?id=${t.id}`)} >Abrir bitácora</Boton>
              </td>
            </tr>
          ))}
        </tbody>
      </Tabla>
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
        {criticos.length > 0 && (
          <Aviso tono="danger">
            {criticos.length === 1 ? "1 ticket crítico pendiente" : `${criticos.length} tickets críticos pendientes`}:{" "}
            {criticos.map((t) => `${codigoTicket(t)} (hace ${antiguedad(t.fechaCreacion)})`).join(", ")}. Atiéndelos primero.
          </Aviso>
        )}
      </div>
    </TecnicoLayout>
  );
}
