import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Boton from "../estilo/Boton";
import Aviso from "../estilo/Aviso";
import Tabla from "../estilo/Tabla";
import Paginacion from "../estilo/Paginacion";
import FiltroSeleccionado from "../estilo/FiltroSeleccionado";
import TituloPagina from "../estilo/TituloPagina";
import SupervisorLayout from "../components/SupervisorLayout";
import { getAmbientes, getTickets } from "../services/api";
import { esActivo, paginar, totalPaginas } from "../services/utilidades";

export default function H2Ambientes() {
  const navigate = useNavigate();
  const [ambientes, setAmbientes] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [busqueda, setBusqueda] = useState("");
  // Filtros Sede / Pabellón / Tipo ("" = todos); las opciones salen de los propios datos
  const [filtros, setFiltros] = useState({ sede: "", pabellon: "", tipo: "" });
  const [pagina, setPagina] = useState(1);

  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        const [a, t] = await Promise.all([getAmbientes(), getTickets()]);
        if (!activo) return;
        setAmbientes(a);
        setTickets(t);
      } catch (e) {
        if (activo) setError(e.message);
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => { activo = false; };
  }, []);

  const abiertosDe = (idAmbiente) => tickets.filter((t) => t.idAmbiente === idAmbiente && esActivo(t)).length;
  const texto = busqueda.toLowerCase();
  const visibles = ambientes.filter(
    (a) =>
      (!filtros.sede || a.sede === filtros.sede) &&
      (!filtros.pabellon || a.pabellon === filtros.pabellon) &&
      (!filtros.tipo || a.tipo === filtros.tipo) &&
      [a.nombre, a.ubicacion, a.tipo].some((v) => (v ?? "").toLowerCase().includes(texto))
  );
  // Valores distintos de un campo, ordenados, para las opciones de cada filtro
  const opciones = (campo) => [...new Set(ambientes.map((a) => a[campo]).filter(Boolean))].sort();
  function cambiarFiltro(campo, valor) {
    setFiltros((f) => ({ ...f, [campo]: valor }));
    setPagina(1);
  }
  const FILTROS = [
    { campo: "sede", etiqueta: "Sede" },
    { campo: "pabellon", etiqueta: "Pabellón" },
    { campo: "tipo", etiqueta: "Tipo" },
  ];
  // Paginación local: el API devuelve todos los ambientes
  const paginas = totalPaginas(visibles.length);
  const actual = Math.min(pagina, paginas);
  const filasPagina = paginar(visibles, actual);
  return (
    <SupervisorLayout pagina="ambientes">
      <TituloPagina
        titulo="Sedes y ambientes"
        descripcion={`${ambientes.length} ambientes registrados en el Campus Monterrico`}
      >
        <Boton variante="primario" onClick={() => navigate("/h2/nuevo-ambiente")}>Nuevo ambiente</Boton>
      </TituloPagina>
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <input
          className="h-10 w-full rounded-sm border border-border bg-white px-3 text-[13px] placeholder:text-muted sm:w-80"
          type="text"
          placeholder="Buscar por código o nombre"
          aria-label="Buscar por código o nombre"
          value={busqueda}
          onChange={(e) => { setBusqueda(e.target.value); setPagina(1); }}
        />
        {/* Filtro activo = chip con ×; inactivo = desplegable "Campo: todos" */}
        {FILTROS.map(({ campo, etiqueta }) =>
          filtros[campo] ? (
            <FiltroSeleccionado key={campo} onQuitar={() => cambiarFiltro(campo, "")}>
              {etiqueta}: {filtros[campo].toLowerCase()}
            </FiltroSeleccionado>
          ) : (
            <select
              key={campo}
              aria-label={`Filtrar por ${etiqueta.toLowerCase()}`}
              className="h-10 rounded-sm border border-border bg-white px-3 text-[13px] text-muted"
              value=""
              onChange={(e) => cambiarFiltro(campo, e.target.value)}
            >
              <option value="">{etiqueta}: todos</option>
              {opciones(campo).map((v) => <option key={v} value={v}>{v}</option>)}
            </select>
          )
        )}
      </div>
      {error && <div className="mb-4"><Aviso tono="danger">{error}</Aviso></div>}
      <Tabla titulo="Ambientes">
        <thead>
          <tr>
            <th scope="col">CÓDIGO</th>
            <th scope="col">TIPO DE AMBIENTE</th>
            <th scope="col">PABELLÓN</th>
            <th scope="col">PISO</th>
            <th scope="col">SEDE</th>
            <th scope="col">CAPACIDAD</th>
            <th scope="col">TICKETS ABIERTOS</th>
          </tr>
        </thead>
        <tbody>
          {cargando && (
            <tr><td colSpan={7} className="text-muted">Cargando ambientes…</td></tr>
          )}
          {!cargando && !error && visibles.length === 0 && (
            <tr><td colSpan={7} className="text-muted">No hay ambientes que coincidan con la búsqueda.</td></tr>
          )}
          {filasPagina.map((a) => (
            <tr key={a.id}>
              <td className="font-mono text-primary">{a.nombre}</td>
              <td>{a.tipo ?? "—"}</td>
              <td>{a.pabellon ?? "—"}</td>
              <td>{a.piso ?? "—"}</td>
              <td className="text-muted">{a.sede ?? "—"}</td>
              <td>{a.capacidad ?? "—"}</td>
              <td>{abiertosDe(a.id)}</td>
            </tr>
          ))}
        </tbody>
      </Tabla>
      <Paginacion pagina={actual} paginas={paginas} onCambiar={setPagina}>
        Mostrando {filasPagina.length} de {visibles.length} ambientes
      </Paginacion>
    </SupervisorLayout>
  );
}
