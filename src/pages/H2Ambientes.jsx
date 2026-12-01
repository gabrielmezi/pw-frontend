import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import SupervisorLayout from "../components/SupervisorLayout"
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
            <div>
                <p className="text-2xl font-bold">Sedes y ambientes</p>
                <div className="flex items-center">
                    <p className="text-sm text-gray-500">{ambientes.length} ambientes registrados en el Campus Monterrico</p>
                    <button type="button" onClick={() => navigate("/h2/nuevo-ambiente")}
                        className="text-sm  ml-[630px] text-white bg-[#163A5A] rounded-md shadow-md py-2 w-[150px] border border-[#3B6FA8] hover:bg-blue-200 hover:text-black" id="NuevoAmbiente">Nuevo ambiente</button>
                </div>

                <div className="mt-2 flex items-center">
                    <input className="bg-white text-gray-500 border border-gray-300 rounded-md text-sm shadow-sm p-2 w-[250px]"
                        type="text" placeholder="Buscar por nombre o ubicación" id="Buscar"
                        value={busqueda} onChange={(e) => { setBusqueda(e.target.value); setPagina(1); }} />
                </div>

                <div className="mt-4 bg-white rounded-md border border-gray-200 w-[1100px]">

                    <div className="flex items-center p-3 border-b border-gray-200 text-xs text-gray-500 font-bold bg-[#F8FAFC]">
                        <p className="w-[120px]">NOMBRE</p>
                        <p className="w-[120px]">UBICACIÓN</p>
                        <p className="w-[150px]">TICKETS ABIERTOS</p>
                    </div>

                    <div className="text-sm">
                        {cargando && (
                            <div className="flex items-center p-3">
                                <p className="text-gray-500">Cargando ambientes…</p>
                            </div>
                        )}
                        {error && (
                            <div className="flex items-center p-3">
                                <p className="text-[#B4322B]">{error}</p>
                            </div>
                        )}
                        {!cargando && !error && visibles.length === 0 && (
                            <div className="flex items-center p-3">
                                <p className="text-gray-500">No hay ambientes que coincidan con la búsqueda.</p>
                            </div>
                        )}
                        {filasPagina.map((a) => (
                            <div key={a.id} className="flex items-center p-3">
                                <p className="w-[120px] font-bold text-[#163A5A]">{a.nombre}</p>
                                <p className="w-[120px]">{a.ubicacion ?? "—"}</p>
                                <p className="w-[150px]">{abiertosDe(a.id)}</p>
                            </div>
                        ))}
                    </div>

                    <div className="flex items-center p-3 border-t border-gray-200">
                        <p className="text-xs text-gray-500">Mostrando {filasPagina.length} de {visibles.length} ambientes</p>

                        <div className="ml-[530px] flex items-center">
                            <button type="button" disabled={actual === 1} onClick={() => setPagina(actual - 1)} className="px-3 py-1 text-xs border border-gray-300 rounded bg-white text-gray-500">Anterior</button>
                            {Array.from({ length: paginas }, (_, i) => i + 1).map((n) => (
                                <button key={n} type="button" onClick={() => setPagina(n)}
                                    className={n === actual
                                        ? "ml-2 px-3 py-1 text-xs border border-[#163A5A] bg-[#163A5A] text-white rounded"
                                        : "ml-2 px-3 py-1 text-xs border border-gray-300 rounded bg-white text-gray-500"}>{n}</button>
                            ))}
                            <button type="button" disabled={actual === paginas} onClick={() => setPagina(actual + 1)}
                                className="ml-2 px-3 py-1 text-xs border border-gray-300 rounded bg-white text-gray-600">Siguiente</button>
                        </div>
                    </div>
                </div>
            </div>
        </SupervisorLayout>
    );
}
