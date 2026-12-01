import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import SupervisorLayout from "../components/SupervisorLayout"
import H2CatalogoVacio from "./H2CatalogoVacio";
import { actualizarCategoria, getCategorias, getTickets } from "../services/api";
import { esActivo, paginar, totalPaginas } from "../services/utilidades";

export default function H2Categorias() {
  const navigate = useNavigate();
  const [categorias, setCategorias] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [soloActivas, setSoloActivas] = useState(true);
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
      (c.nombre.toLowerCase().includes(texto) || (c.descripcion ?? "").toLowerCase().includes(texto))
  );
  // Paginación local: el API devuelve todas las categorías
  const paginas = totalPaginas(visibles.length);
  const actual = Math.min(pagina, paginas);
  const filasPagina = paginar(visibles, actual);
  const activas = categorias.filter((c) => c.activa).length;
  const filtrosActivos = (soloActivas ? 1 : 0) + (busqueda ? 1 : 0);

  return (
    <SupervisorLayout pagina="categorias">
      <div>
        <h1 className="text-2xl font-bold">Categorías de servicio</h1>
        <div className="flex">
          <p className="text-gray-500">{activas} categorías activas · {categorias.length} registradas · la prioridad por defecto se aplica a cada
            ticket nuevo</p>
          <button type="button" onClick={() => navigate("/h2/editar-categoria")}
            className="text-sm ml-[270px] text-white bg-[#163A5A] rounded-md shadow-md py-2 w-[150px] border border-[#3B6FA8] hover:bg-blue-200 hover:text-black"
            id="NuevaCategoría">Nueva Categoría</button>
        </div>

        <div className="flex items-center mt-4">
          <input
            className="border border-gray-300 rounded-sm shadow-md w-[400px] p-2 focus:placeholder-transparent focus:outline-none"
            type="text" placeholder="Buscar categoría o subcategoría" id="BuscarCategoría"
            value={busqueda} onChange={(e) => { setBusqueda(e.target.value); setPagina(1); }} />
          <button className="ml-4 text-[#163A5A] bg-[#E7EFF6] border border-[#163A5A] rounded-md shadow-md w-[130px] p-2"
            id="SoloActivas" type="button" onClick={() => { setSoloActivas(!soloActivas); setPagina(1); }}>{soloActivas ? "Solo Activas x" : "Todas"}</button>

          <p className="ml-[350px] text-xs text-gray-500">Filtros activos: {filtrosActivos} ·</p>
          <button className="ml-2 text-xs text-[#3B6FA8] font-bold hover:text-blue-900" id="Limpiar" type="button"
            onClick={() => { setBusqueda(""); setSoloActivas(false); setPagina(1); }}>Limpiar</button>

        </div>

        <div className="flex items-center mt-4 border border-gray-300 rounded-sm shadow-md p-2 w-[1200px]">
          <p className="text-xs text-gray-500 font-bold">CATEGORÍA · SUBCATEGORÍA</p>
          <p className="ml-[350px] text-xs text-gray-500 font-bold">TICKETS ABIERTOS</p>
          <p className="ml-12 text-xs text-gray-500 font-bold">ESTADO</p>
          <p className="ml-12 text-xs text-gray-500 font-bold">ACCIONES</p>

        </div>

        {cargando && (
          <div className="bg-white border border-gray-300 w-[1200px] p-2">
            <p className="text-gray-500">Cargando categorías…</p>
          </div>
        )}
        {error && (
          <div className="bg-white border border-gray-300 w-[1200px] p-2">
            <p className="text-[#B4322B]">{error}</p>
          </div>
        )}
        {!cargando && !error && visibles.length === 0 && (
          <div className="bg-white border border-gray-300 w-[1200px] p-2">
            <p className="text-gray-500">Ninguna categoría coincide con los filtros.</p>
          </div>
        )}

        {filasPagina.map((c) => (
          <div key={c.id} className="bg-white border border-gray-300 w-[1200px] p-2">
            <div className="flex items-center">
              <p className="font-bold">{c.nombre}</p>
              <p className="ml-[420px]">{abiertosDe(c.id)}</p>
              {c.activa ? (
                <p className="ml-[150px] text-[#1E7F4D] bg-green-50 border border-[#1E7F4D] rounded-sm border px-[5px]">Activa</p>
              ) : (
                <p className="ml-[150px] text-[#B4322B] bg-red-100 border-[#B4322B] rounded-sm border px-[5px]">Inactiva</p>
              )}
              <button type="button" onClick={() => navigate(`/h2/editar-categoria?id=${c.id}`)} className="ml-[40px] text-[#163A5A] text-xs font-bold hover:text-blue-500">Editar</button>
              {c.activa ? (
                <button type="button" onClick={() => navigate(`/h2/desactivar-categoria?id=${c.id}`)} className="ml-[20px] text-[#B4322B] text-xs font-bold hover:text-red-500">Desactivar</button>
              ) : (
                <button type="button" onClick={() => activar(c.id)} className="ml-[20px] text-[#B4322B] text-xs font-bold hover:text-red-500">Activar</button>
              )}
            </div>

            {c.descripcion && (
              <div className="mt-4 flex items-center">
                <p>{c.descripcion}</p>
              </div>
            )}
          </div>
        ))}

        <div className="flex items-center bg-white border border-gray-300 w-[1200px] p-2">
          <p className="text-xs text-gray-500">Mostrando {filasPagina.length} de {visibles.length} filas · {categorias.length} categorías</p>
          <button type="button" disabled={actual === 1} onClick={() => setPagina(actual - 1)} className="ml-[640px] px-3 py-1 text-xs border border-gray-300 rounded bg-white text-gray-500">Anterior</button>
          {Array.from({ length: paginas }, (_, i) => i + 1).map((n) => (
            <button key={n} type="button" onClick={() => setPagina(n)}
              className={n === actual
                ? "ml-[10px] px-3 py-1 text-xs border border-[#163A5A] bg-[#163A5A] text-white rounded"
                : "ml-[10px] px-3 py-1 text-xs border border-gray-300 rounded bg-white text-gray-500"}>{n}</button>
          ))}
          <button type="button" disabled={actual === paginas} onClick={() => setPagina(actual + 1)}
            className="ml-[10px] px-3 py-1 text-xs border border-gray-300 rounded bg-white text-gray-600">Siguiente</button>
        </div>
      </div>
    </SupervisorLayout>
  );
}
