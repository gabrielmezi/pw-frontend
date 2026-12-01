import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Boton from "../estilo/Boton";
import Aviso from "../estilo/Aviso";
import Tabla from "../estilo/Tabla";
import Paginacion from "../estilo/Paginacion";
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
    (a) => a.nombre.toLowerCase().includes(texto) || (a.ubicacion ?? "").toLowerCase().includes(texto)
  );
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
          placeholder="Buscar por nombre o ubicación"
          aria-label="Buscar por nombre o ubicación"
          value={busqueda}
          onChange={(e) => { setBusqueda(e.target.value); setPagina(1); }}
        />
      </div>
      {error && <div className="mb-4"><Aviso tono="danger">{error}</Aviso></div>}
      <Tabla titulo="Ambientes">
        <thead>
          <tr>
            <th scope="col">NOMBRE</th>
            <th scope="col">UBICACIÓN</th>
            <th scope="col">TICKETS ABIERTOS</th>
          </tr>
        </thead>
        <tbody>
          {cargando && (
            <tr><td colSpan={3} className="text-muted">Cargando ambientes…</td></tr>
          )}
          {!cargando && !error && visibles.length === 0 && (
            <tr><td colSpan={3} className="text-muted">No hay ambientes que coincidan con la búsqueda.</td></tr>
          )}
          {filasPagina.map((a) => (
            <tr key={a.id}>
              <td className="font-mono text-primary">{a.nombre}</td>
              <td>{a.ubicacion ?? "—"}</td>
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
