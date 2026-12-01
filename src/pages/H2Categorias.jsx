import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Boton from "../estilo/Boton";
import Etiqueta from "../estilo/Etiqueta";
import Aviso from "../estilo/Aviso";
import Tabla from "../estilo/Tabla";
import Paginacion from "../estilo/Paginacion";
import FiltroSeleccionado from "../estilo/FiltroSeleccionado";
import TituloPagina from "../estilo/TituloPagina";
import SupervisorLayout from "../components/SupervisorLayout";
import { EtiquetaPrioridad } from "../components/EtiquetasTicket";
import H2CatalogoVacio from "./H2CatalogoVacio";
import { actualizarCategoria, getCategorias, getTickets } from "../services/api";
import { PRIORIDADES, esActivo, horasEsperadas, paginar, totalPaginas } from "../services/utilidades";

export default function H2Categorias() {
  const navigate = useNavigate();
  const [categorias, setCategorias] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [soloActivas, setSoloActivas] = useState(true);
  // Filtro "Prioridad: todas" (valor del enum o "" para todas)
  const [prioridad, setPrioridad] = useState("");
  const [recarga, setRecarga] = useState(0);
  const [pagina, setPagina] = useState(1);

  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        const [c, t] = await Promise.all([getCategorias(), getTickets()]);
        if (!activo) return;
        setCategorias(c);
        setTickets(t);
      } catch (e) {
        if (activo) setError(e.message);
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => { activo = false; };
  }, [recarga]);

  // Reactivar una categoría inactiva (PUT /categorias/:id)
  async function activar(id) {
    try {
      await actualizarCategoria(id, { activa: true });
      setRecarga((r) => r + 1);
    } catch (e) {
      setError(e.message);
    }
  }

  // Estado vacío: se muestra la pantalla de catálogo vacío de la maqueta
  if (!cargando && !error && categorias.length === 0) return <H2CatalogoVacio />;

  const abiertosDe = (idCategoria) => tickets.filter((t) => t.idCategoria === idCategoria && esActivo(t)).length;
  const texto = busqueda.toLowerCase();
  const visibles = categorias.filter(
    (c) =>
      (!soloActivas || c.activa) &&
      (!prioridad || c.prioridad === prioridad) &&
      (c.nombre.toLowerCase().includes(texto) || (c.descripcion ?? "").toLowerCase().includes(texto))
  );
  // Paginación local: el API devuelve todas las categorías
  const paginas = totalPaginas(visibles.length);
  const actual = Math.min(pagina, paginas);
  const filasPagina = paginar(visibles, actual);
  const activas = categorias.filter((c) => c.activa).length;
  const filtrosActivos = (soloActivas ? 1 : 0) + (busqueda ? 1 : 0) + (prioridad ? 1 : 0);

  return (
    <SupervisorLayout pagina="categorias">
      <TituloPagina
        titulo="Categorías de servicio"
        descripcion={`${activas} categorías activas · ${categorias.length} registradas`}
      >
        <Boton variante="primario" onClick={() => navigate("/h2/editar-categoria")}>Nueva categoría</Boton>
      </TituloPagina>
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <input
          className="h-10 w-full rounded-sm border border-border bg-white px-3 text-[13px] placeholder:text-muted sm:w-80"
          type="text"
          placeholder="Buscar categoría o subcategoría"
          aria-label="Buscar categoría o subcategoría"
          value={busqueda}
          onChange={(e) => { setBusqueda(e.target.value); setPagina(1); }}
        />
        {soloActivas ? (
          <FiltroSeleccionado onQuitar={() => { setSoloActivas(false); setPagina(1); }}>Solo activas</FiltroSeleccionado>
        ) : (
          <Boton variante="secundario" onClick={() => { setSoloActivas(true); setPagina(1); }}>Solo activas</Boton>
        )}
        <select
          aria-label="Filtrar por prioridad"
          className="h-10 rounded-sm border border-border bg-white px-3 text-[13px] text-muted"
          value={prioridad}
          onChange={(e) => { setPrioridad(e.target.value); setPagina(1); }}
        >
          <option value="">Prioridad: todas</option>
          {Object.entries(PRIORIDADES).map(([clave, { texto }]) => (
            <option key={clave} value={clave}>Prioridad: {texto.toLowerCase()}</option>
          ))}
        </select>
        <span className="ml-auto text-[13px] text-muted">Filtros activos: {filtrosActivos}</span>
        <Boton variante="terciario" onClick={() => { setBusqueda(""); setSoloActivas(false); setPrioridad(""); setPagina(1); }}>Limpiar filtros</Boton>
      </div>
      {error && <div className="mb-4"><Aviso tono="danger">{error}</Aviso></div>}
      <Tabla titulo="Categorías de servicio">
        <thead>
          <tr>
            <th scope="col">CATEGORÍA · SUBCATEGORÍA</th>
            <th scope="col">PRIORIDAD</th>
            <th scope="col">TIEMPO ESPERADO</th>
            <th scope="col">TICKETS ABIERTOS</th>
            <th scope="col">ESTADO</th>
            <th scope="col">ACCIONES</th>
          </tr>
        </thead>
        <tbody>
          {cargando && (
            <tr><td colSpan={6} className="text-muted">Cargando categorías…</td></tr>
          )}
          {!cargando && !error && visibles.length === 0 && (
            <tr><td colSpan={6} className="text-muted">Ninguna categoría coincide con los filtros.</td></tr>
          )}
          {filasPagina.map((c) => (
            <tr key={c.id}>
              <td>
                {c.nombre}
                {c.descripcion && <span className="block text-xs font-normal text-muted">{c.descripcion}</span>}
              </td>
              <td><EtiquetaPrioridad prioridad={c.prioridad} /></td>
              <td className="whitespace-nowrap">{horasEsperadas(c) ? `${horasEsperadas(c)} h hábiles` : "—"}</td>
              <td>{abiertosDe(c.id)}</td>
              <td>
                {c.activa ? <Etiqueta tono="success">Activa</Etiqueta> : <Etiqueta tono="muted">Inactiva</Etiqueta>}
              </td>
              <td>
                <div data-acciones className="flex items-center">
                  <Boton variante="terciario" onClick={() => navigate(`/h2/editar-categoria?id=${c.id}`)}>Editar</Boton>
                  {c.activa ? (
                    <Boton variante="terciarioPeligro" onClick={() => navigate(`/h2/desactivar-categoria?id=${c.id}`)}>Desactivar</Boton>
                  ) : (
                    <Boton variante="terciario" onClick={() => activar(c.id)}>Activar</Boton>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </Tabla>
      <Paginacion pagina={actual} paginas={paginas} onCambiar={setPagina}>
        Mostrando {filasPagina.length} de {visibles.length} filas · {categorias.length} categorías
      </Paginacion>
    </SupervisorLayout>
  );
}
