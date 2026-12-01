import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Selector from "../estilo/Selector";
import FiltroSeleccionado from "../estilo/FiltroSeleccionado";
import Paginacion from "../estilo/Paginacion";
import TituloPagina from "../estilo/TituloPagina";
import UsuarioLayout from "../components/UsuarioLayout";
import { EtiquetaEstado, EtiquetaPrioridad } from "../components/EtiquetasTicket";
import H3SinTickets from "./H3SinTickets";
import { useAuth } from "../context/AuthContext";
import { getCategorias, getTickets } from "../services/api";
import { ESTADOS, codigoTicket, esActivo, formatearFecha, paginar, textoEstado, tituloDelCampo, totalPaginas } from "../services/utilidades";

// Clases de celda de la tabla de la maqueta
const TH = "bg-background px-3 py-2 text-[11px] font-medium text-muted";
const TD = "h-10 border-t border-border px-3 py-1";

// Filtro de estado: "en-curso" (por defecto, como en la maqueta), "todos" o un valor del enum
const ESTADO_POR_DEFECTO = "en-curso";
function textoFiltroEstado(estado) {
  if (estado === "en-curso") return "en curso";
  return textoEstado(estado).toLowerCase();
}

export default function H3MisTickets() {
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  // Los filtros viven en la URL (?estado=&categoria=): no se pierden al volver del detalle
  const [params, setParams] = useSearchParams();
  const estado = params.get("estado") ?? ESTADO_POR_DEFECTO;
  const idCategoria = params.get("categoria") ?? "";
  const [busqueda, setBusqueda] = useState("");
  const [pagina, setPagina] = useState(1);

  // Cambia un filtro de la URL (vacío = se quita) y vuelve a la página 1
  function cambiarFiltro(nombre, valor) {
    const siguiente = new URLSearchParams(params);
    if (valor === "") siguiente.delete(nombre);
    else siguiente.set(nombre, valor);
    setParams(siguiente, { replace: true });
    setPagina(1);
  }

  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        const [t, c] = await Promise.all([getTickets({ idSolicitante: usuario.id }), getCategorias()]);
        if (!activo) return;
        setTickets(t);
        setCategorias(c);
      } catch (e) {
        if (activo) setError(e.message);
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => { activo = false; };
  }, [usuario.id]);

  // Estado vacío: pantalla "sin tickets" de la maqueta
  if (!cargando && !error && tickets.length === 0) return <H3SinTickets />;

  const texto = busqueda.trim().toUpperCase();
  const visibles = tickets.filter(
    (t) =>
      (estado === "todos" || (estado === "en-curso" ? esActivo(t) : t.estado === estado)) &&
      (!idCategoria || String(t.idCategoria) === idCategoria) &&
      (codigoTicket(t).includes(texto) || t.titulo.toUpperCase().includes(texto))
  );
  const enCurso = tickets.filter(esActivo).length;
  // Paginación local: el API devuelve todos los tickets del solicitante
  const paginas = totalPaginas(visibles.length);
  const actual = Math.min(pagina, paginas);
  const filasPagina = paginar(visibles, actual);

  function limpiarFiltros() {
    setBusqueda("");
    setParams({ estado: "todos" }, { replace: true });
    setPagina(1);
  }

  return (
    <UsuarioLayout pagina="mis-tickets">
      <TituloPagina
        titulo="Mis tickets"
        descripcion={`${tickets.length} tickets registrados · ${enCurso} en curso`}
      >
        <button type="button" onClick={() => navigate("/h3/nuevo-ticket")} className="enabled:hover:bg-primary-dark inline-flex min-h-10 items-center justify-center rounded-sm bg-primary px-4 py-2 text-[13px] font-medium text-white transition">
          Registrar un ticket
        </button>
      </TituloPagina>
      <div
        className="mb-4 flex flex-wrap items-end gap-3"
        onChange={(e) => {
          const titulo = tituloDelCampo(e.target);
          if (titulo === "Estado") cambiarFiltro("estado", e.target.value === ESTADO_POR_DEFECTO ? "" : e.target.value);
          if (titulo === "Categoría") cambiarFiltro("categoria", e.target.value);
        }}
      >
        <input
          className="h-10 w-full rounded-sm border border-border bg-white px-3 font-mono text-[13px] placeholder:text-muted sm:w-80"
          placeholder="TCK-2026-…"
          value={busqueda}
          onChange={(e) => { setBusqueda(e.target.value); setPagina(1); }}
        />
        {estado !== "todos" && (
          <FiltroSeleccionado onQuitar={() => cambiarFiltro("estado", "todos")}>
            Estado: {textoFiltroEstado(estado)}
          </FiltroSeleccionado>
        )}
        {/* key = valor: el Selector (no controlado) se vuelve a montar si el filtro cambia desde fuera */}
        <Selector key={`estado-${estado}`} titulo="Estado" valor={estado} flechaInterior>
          <option value="todos">Estado: Todos</option>
          <option value="en-curso">En curso</option>
          {Object.entries(ESTADOS).map(([valor, { texto }]) => (
            <option key={valor} value={valor}>{texto}</option>
          ))}
        </Selector>
        <Selector key={`categoria-${idCategoria}-${categorias.length}`} titulo="Categoría" valor={idCategoria} flechaInterior>
          <option value="">Categoria: Todas</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>{c.nombre}</option>
          ))}
        </Selector>
        <button type="button" onClick={limpiarFiltros} className="enabled:hover:bg-gray-200 cursor-pointer rounded-sm px-1 py-2 text-[13px] text-primary transition">
          Limpiar filtros
        </button>
      </div>
      {/* Tabla de la maqueta con las filas del API */}
      <div className="overflow-x-auto rounded-t-sm border border-border bg-white">
        <table className="w-full min-w-[1000px] text-left text-[13px]">
          <caption className="sr-only">Mis tickets</caption>
          <thead>
            <tr>
              <th scope="col" className={TH}>CÓDIGO</th>
              <th scope="col" className={TH}>ASUNTO</th>
              <th scope="col" className={TH}>CATEGORÍA</th>
              <th scope="col" className={TH}>AMBIENTE</th>
              <th scope="col" className={TH}>REGISTRADO</th>
              <th scope="col" className={TH}>PRIORIDAD</th>
              <th scope="col" className={TH}>ESTADO</th>
            </tr>
          </thead>
          <tbody>
            {cargando && (
              <tr><td colSpan={7} className={`${TD} text-muted`}>Cargando tickets…</td></tr>
            )}
            {error && (
              <tr><td colSpan={7} className={`${TD} text-danger`}>{error}</td></tr>
            )}
            {!cargando && !error && visibles.length === 0 && (
              <tr><td colSpan={7} className={`${TD} text-muted`}>Ningún ticket coincide con los filtros.</td></tr>
            )}
            {filasPagina.map((t) => (
              <tr key={t.id} className="">
                <td className={`${TD} whitespace-nowrap font-medium`}>
                  <button type="button" onClick={() => navigate(`/h3/detalle-ticket?id=${t.id}`)} className="whitespace-nowrap font-mono text-xs text-primary">
                    {codigoTicket(t)}
                  </button>
                </td>
                <td className={`${TD} w-[29%]`}>{t.titulo}</td>
                <td className={`${TD} text-xs text-muted`}>{t.categoria?.nombre}{t.categoria?.descripcion ? ` · ${t.categoria.descripcion}` : ""}</td>
                <td className={`${TD} font-mono font-medium`}>{t.ambiente?.nombre ?? "—"}</td>
                <td className={`${TD} whitespace-nowrap text-muted`}>{formatearFecha(t.fechaCreacion)}</td>
                <td className={TD}>
                  <EtiquetaPrioridad prioridad={t.prioridad} />
                </td>
                <td className={TD}>
                  <EtiquetaEstado estado={t.estado} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Paginacion pagina={actual} paginas={paginas} onCambiar={setPagina}>
        Mostrando {filasPagina.length} de {visibles.length} tickets
      </Paginacion>
    </UsuarioLayout>
  );
}
