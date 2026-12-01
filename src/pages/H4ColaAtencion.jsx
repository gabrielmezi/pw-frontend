import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Boton from "../estilo/Boton";
import Campo from "../estilo/Campo";
import Selector from "../estilo/Selector";
import Etiqueta from "../estilo/Etiqueta";
import Aviso from "../estilo/Aviso";
import Tabla from "../estilo/Tabla";
import FiltroSeleccionado from "../estilo/FiltroSeleccionado";
import TituloPagina from "../estilo/TituloPagina";
import SupervisorLayout from "../components/SupervisorLayout";
import { EtiquetaEstado, EtiquetaPrioridad } from "../components/EtiquetasTicket";
import H4ColaVacia from "./H4ColaVacia";
import { getAmbientes, getCategorias, getTickets } from "../services/api";
import { ESTADOS, ESTADOS_ACTIVOS, PRIORIDADES, antiguedad, codigoTicket, esActivo, esHoy, textoEstado, tituloDelCampo } from "../services/utilidades";

// La cola muestra primero los tickets EN_COLA y luego el resto de tickets en curso
const ORDEN_ESTADO = { EN_COLA: 0, ABIERTO: 1, ASIGNADO: 2, EN_ATENCION: 3 };

export default function H4ColaAtencion() {
  const navigate = useNavigate();
  const [enCola, setEnCola] = useState([]);
  const [todos, setTodos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [ambientes, setAmbientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [seleccion, setSeleccion] = useState([]);
  // Filtros de la cola; prioridad y estado usan solo valores de los enums del backend
  const [filtros, setFiltros] = useState({ texto: "", idCategoria: "", idAmbiente: "", prioridad: "", estado: "", orden: "Antigüedad" });
  const [versionFiltros, setVersionFiltros] = useState(0);
  const [errorAccion, setErrorAccion] = useState("");

  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        // GET /tickets?estado=EN_COLA (sin asignar) + GET /tickets (para el resto en curso y los contadores)
        const [cola, lista, c, a] = await Promise.all([
          getTickets({ estado: "EN_COLA" }),
          getTickets(),
          getCategorias(),
          getAmbientes(),
        ]);
        if (!activo) return;
        setEnCola(cola);
        setTodos(lista);
        setCategorias(c);
        setAmbientes(a);
      } catch (e) {
        if (activo) setError(e.message);
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => { activo = false; };
  }, []);

  // Estado vacío: pantalla "cola vacía" de la maqueta
  if (!cargando && !error && todos.filter(esActivo).length === 0) return <H4ColaVacia />;

  // Los filtros de estilo/ no reciben onChange: se escucha en el contenedor
  function alCambiarFiltro(e) {
    const titulo = tituloDelCampo(e.target);
    const valor = e.target.value;
    if (titulo === "BUSCAR CÓDIGO O ASUNTO") setFiltros((f) => ({ ...f, texto: valor }));
    if (titulo === "CATEGORÍA") setFiltros((f) => ({ ...f, idCategoria: valor }));
    if (titulo === "AMBIENTE") setFiltros((f) => ({ ...f, idAmbiente: valor }));
    if (titulo === "PRIORIDAD") setFiltros((f) => ({ ...f, prioridad: valor }));
    if (titulo === "ESTADO") setFiltros((f) => ({ ...f, estado: valor }));
    if (titulo === "ORDEN") setFiltros((f) => ({ ...f, orden: valor }));
  }

  function limpiarFiltros() {
    setFiltros({ texto: "", idCategoria: "", idAmbiente: "", prioridad: "", estado: "", orden: "Antigüedad" });
    setVersionFiltros((v) => v + 1);
  }

  const texto = filtros.texto.trim().toUpperCase();
  const idsEnCola = new Set(enCola.map((t) => t.id));
  const filas = [...enCola, ...todos.filter((t) => esActivo(t) && !idsEnCola.has(t.id))]
    .filter(
      (t) =>
        (!filtros.idCategoria || String(t.idCategoria) === filtros.idCategoria) &&
        (!filtros.idAmbiente || String(t.idAmbiente) === filtros.idAmbiente) &&
        (!filtros.prioridad || t.prioridad === filtros.prioridad) &&
        (!filtros.estado || t.estado === filtros.estado) &&
        (codigoTicket(t).includes(texto) || t.titulo.toUpperCase().includes(texto))
    )
    .sort((a, b) => {
      if (filtros.orden === "Prioridad") return PRIORIDADES[a.prioridad].orden - PRIORIDADES[b.prioridad].orden;
      if (filtros.orden === "Tiempo sin atención") return new Date(a.fechaCreacion) - new Date(b.fechaCreacion);
      // Antigüedad: primero la cola sin asignar, luego por fecha de registro
      return ORDEN_ESTADO[a.estado] - ORDEN_ESTADO[b.estado] || new Date(a.fechaCreacion) - new Date(b.fechaCreacion);
    });

  const cuenta = (estado) => todos.filter((t) => t.estado === estado).length;
  // Chips azules de los filtros aplicados: la × quita solo ese filtro
  const chips = [
    filtros.idCategoria && { clave: "idCategoria", texto: `Categoría: ${categorias.find((c) => String(c.id) === filtros.idCategoria)?.nombre ?? ""}` },
    filtros.idAmbiente && { clave: "idAmbiente", texto: `Ambiente: ${ambientes.find((a) => String(a.id) === filtros.idAmbiente)?.nombre ?? ""}` },
    filtros.prioridad && { clave: "prioridad", texto: `Prioridad: ${PRIORIDADES[filtros.prioridad].texto.toLowerCase()}` },
    filtros.estado && { clave: "estado", texto: `Estado: ${textoEstado(filtros.estado).toLowerCase()}` },
  ].filter(Boolean);
  const quitarFiltro = (clave) => setFiltros((f) => ({ ...f, [clave]: "" }));
  const activos = todos.filter(esActivo);
  const sinAsignar = activos.filter((t) => !t.idTecnico).length;
  const criticos = activos.filter((t) => t.prioridad === "CRITICA").length;
  const resueltosHoy = todos.filter((t) => t.estado === "CERRADO" && esHoy(t.fechaCierre)).length;

  const todasMarcadas = filas.length > 0 && filas.every((t) => seleccion.includes(t.id));
  function alternar(id) {
    setErrorAccion("");
    setSeleccion((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }
  function alternarTodas() {
    setSeleccion(todasMarcadas ? [] : filas.map((t) => t.id));
  }

  // Acciones de la barra de selección
  function accionIndividual(ruta) {
    if (seleccion.length !== 1) {
      setErrorAccion("Selecciona un solo ticket para esta acción.");
      return;
    }
    navigate(`${ruta}?id=${seleccion[0]}`);
  }
  function asignar() {
    if (seleccion.length > 1) navigate(`/h4/asignacion-lote?ids=${seleccion.join(",")}`);
    else accionIndividual("/h4/asignar-tecnico");
  }

  return (
    <SupervisorLayout pagina="cola">
      <TituloPagina
        titulo="Cola de atención"
        descripcion={`${activos.length} tickets en curso · ${enCola.length} en cola · ${sinAsignar} sin asignar · ${criticos} críticos`}
      >
        <Etiqueta tono="info">Abiertos {cuenta("ABIERTO") + cuenta("EN_COLA")}</Etiqueta>
        <Etiqueta tono="warning">En atención {cuenta("EN_ATENCION")}</Etiqueta>
        <Etiqueta tono="muted">Asignados {cuenta("ASIGNADO")}</Etiqueta>
        <Etiqueta tono="success">Resueltos hoy {resueltosHoy}</Etiqueta>
      </TituloPagina>
      <div key={versionFiltros} onChange={alCambiarFiltro} className="mb-4 flex flex-wrap items-end gap-3">
        <Campo titulo="BUSCAR CÓDIGO O ASUNTO" valor="" placeholder="Buscar código o asunto" ayuda="" />
        {/* key con el valor: si la × quita el filtro, el Selector (no controlado) vuelve a "Todas" */}
        <Selector key={`cat-${filtros.idCategoria}`} titulo="CATEGORÍA" valor={filtros.idCategoria}>
          <option value="">Todas</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>{c.nombre}</option>
          ))}
        </Selector>
        <Selector key={`amb-${filtros.idAmbiente}`} titulo="AMBIENTE" valor={filtros.idAmbiente}>
          <option value="">Todos</option>
          {ambientes.map((a) => (
            <option key={a.id} value={a.id}>{a.nombre}</option>
          ))}
        </Selector>
        <Selector key={`pri-${filtros.prioridad}`} titulo="PRIORIDAD" valor={filtros.prioridad}>
          <option value="">Todas</option>
          {Object.entries(PRIORIDADES).map(([clave, { texto }]) => (
            <option key={clave} value={clave}>{texto}</option>
          ))}
        </Selector>
        <Selector key={`est-${filtros.estado}`} titulo="ESTADO" valor={filtros.estado}>
          <option value="">Todos en curso</option>
          {ESTADOS_ACTIVOS.map((e) => (
            <option key={e} value={e}>{ESTADOS[e].texto}</option>
          ))}
        </Selector>
        {chips.map((c) => (
          <FiltroSeleccionado key={c.clave} onQuitar={() => quitarFiltro(c.clave)}>{c.texto}</FiltroSeleccionado>
        ))}
        <Boton variante="terciario" onClick={limpiarFiltros} >Limpiar filtros</Boton><div className="ml-auto"><Selector titulo="ORDEN">
          <option>Antigüedad</option>
          <option>Prioridad</option>
          <option>Tiempo sin atención</option>
        </Selector></div>
      </div>
      {(error || errorAccion) && <div className="mb-4"><Aviso tono="danger">{error || errorAccion}</Aviso></div>}
      <Tabla prioridades titulo="Listado">
        <thead>
          <tr>
            <th scope="col"><input type="checkbox" aria-label="Seleccionar todos los tickets" className="accent-primary" checked={todasMarcadas} onChange={alternarTodas} /></th>
            <th scope="col">CÓDIGO</th>
            <th scope="col">ASUNTO</th>
            <th scope="col">CATEGORÍA</th>
            <th scope="col">AMBIENTE</th>
            <th scope="col">SOLICITANTE</th>
            <th scope="col">ANTIGÜEDAD</th>
            <th scope="col">PRIORIDAD</th>
            <th scope="col">ESTADO</th>
            <th scope="col">TÉCNICO</th>
          </tr>
        </thead>
        <tbody>
          {cargando && (
            <tr><td colSpan={10}>Cargando cola…</td></tr>
          )}
          {!cargando && filas.length === 0 && (
            <tr>
              <td colSpan={10} className="py-10! text-center">
                <p className="text-base font-semibold">No hay tickets con estos filtros</p>
                <p className="mb-3 text-muted">Prueba con otra categoría o ambiente.</p>
                <Boton variante="primario" onClick={limpiarFiltros}>Quitar filtros</Boton>
              </td>
            </tr>
          )}
          {filas.map((t) => (
            <tr key={t.id}>
              <td>
                <input
                  type="checkbox"
                  checked={seleccion.includes(t.id)}
                  onChange={() => alternar(t.id)}
                  className="accent-primary"
                />
              </td>
              <td>
                <span role="link" onClick={() => navigate(`/h3/detalle-ticket?id=${t.id}`)} className="whitespace-nowrap font-mono text-xs text-primary">
                  {codigoTicket(t)}
                </span>
              </td>
              <td>{t.titulo}</td>
              <td>{t.categoria?.nombre}{t.categoria?.descripcion ? ` · ${t.categoria.descripcion}` : ""}</td>
              <td>{t.ambiente?.nombre ?? "—"}</td>
              <td>{t.solicitante?.nombre}</td>
              <td>{antiguedad(t.fechaCreacion)}</td>
              <td>
                <EtiquetaPrioridad prioridad={t.prioridad} />
              </td>
              <td>
                <EtiquetaEstado estado={t.estado} />
              </td>
              <td>{t.tecnico?.nombre ?? "Sin asignar"}</td>
            </tr>
          ))}
        </tbody>
      </Tabla>
      {seleccion.length > 0 && (
        <div className="mx-auto mt-4 flex w-fit flex-wrap items-center justify-center gap-3 rounded-sm bg-primary-dark p-4 text-[13px] text-white shadow-lg">
          <strong>{seleccion.length} {seleccion.length === 1 ? "ticket seleccionado" : "tickets seleccionados"}</strong>
          <Boton variante="secundario" onClick={asignar} >Asignar a técnico</Boton>
          <Boton variante="heredado" onClick={() => accionIndividual("/h4/cambiar-prioridad")} >Cambiar prioridad</Boton>
          <Boton variante="heredado" onClick={() => navigate(`/h4/devolver-cola?ids=${seleccion.join(",")}`)} >Devolver a la cola</Boton>
          <button type="button" onClick={() => setSeleccion([])} className="min-h-10 rounded-sm px-2 text-[13px] text-white/90 hover:bg-white/10 hover:text-white">Quitar selección</button>
        </div>
      )}
    </SupervisorLayout>
  );
}
