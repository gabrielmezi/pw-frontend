import { useEffect, useState } from "react";
import SupervisorLayout from "../components/SupervisorLayout"
import { getCategoria, getCategorias, getTickets, getUsuarios } from "../services/api";
import { esActivo } from "../services/utilidades";

export default function H2TecnicosPorCategoria() {
  const [categorias, setCategorias] = useState([]);
  const [tecnicos, setTecnicos] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        const [lista, usuarios, t] = await Promise.all([getCategorias(), getUsuarios(), getTickets()]);
        // GET /categorias/:id trae los técnicos habilitados de cada categoría
        const detalle = await Promise.all(lista.map((c) => getCategoria(c.id)));
        if (!activo) return;
        setCategorias(detalle);
        setTecnicos(usuarios.filter((u) => u.rol === "TECNICO"));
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

  const habilitado = (categoria, idTecnico) => categoria.tecnicos.some((tc) => tc.idUsuario === idTecnico);
  const cargaDe = (idTecnico) => tickets.filter((t) => t.idTecnico === idTecnico && esActivo(t)).length;
  const abiertosDe = (idCategoria) => tickets.filter((t) => t.idCategoria === idCategoria && esActivo(t)).length;
  // Categoría con menos técnicos habilitados (para la nota informativa)
  const menosCubierta = [...categorias].filter((c) => c.activa).sort((a, b) => a.tecnicos.length - b.tecnicos.length)[0];

  return (
    <SupervisorLayout pagina="tecnicos">
      <div className="max-w-[1200px] mx-auto">
        <div className="flex items-center">
          <div>
            <p className="text-2xl font-bold">Técnicos por categoría</p>
            <p className="text-xs text-gray-500 mt-2">Marca las categorías que cada técnico puede atender. La cola solo
              ofrece técnicos habilitados al asignar.</p>
          </div>
        </div>

        <div className="bg-white rounded-md border border-gray-200 shadow-sm mt-4">
          <div
            className="flex items-center text-[10px] bg-[#F8FAFC] border-b border-gray-200 font-bold text-gray-500 p-3">
            <p>TÉCNICO</p>
            <p className="ml-[150px]">ESPECIALIDAD DECLARADA</p>
            <p className="ml-[60px]">CARGA ACTUAL</p>
            {categorias.map((c, i) => (
              <p key={c.id} className={i === 0 ? "ml-[50px]" : "ml-[40px]"}>{c.nombre.toUpperCase()}</p>
            ))}
          </div>

          {cargando && (
            <div className="flex items-center text-xs p-3 hover:bg-gray-50">
              <p className="text-gray-500">Cargando técnicos…</p>
            </div>
          )}
          {error && (
            <div className="flex items-center text-xs p-3 hover:bg-gray-50">
              <p className="text-[#B4322B]">{error}</p>
            </div>
          )}
          {!cargando && !error && tecnicos.length === 0 && (
            <div className="flex items-center text-xs p-3 hover:bg-gray-50">
              <p className="text-gray-500">No hay técnicos registrados.</p>
            </div>
          )}

          {tecnicos.map((tec) => (
            <div key={tec.id} className="flex items-center text-xs p-3 hover:bg-gray-50">
              <p className="font-bold">{tec.nombre}</p>
              <p className="ml-[90px] text-gray-500">
                {categorias.filter((c) => habilitado(c, tec.id)).map((c) => c.nombre).join(", ") || "—"}
              </p>
              <p className="ml-[80px] font-bold">{cargaDe(tec.id)}tickets</p>
              <div className="flex items-center divide-x divide-gray-200">
                {categorias.map((c, i) =>
                  habilitado(c, tec.id) ? (
                    <div key={c.id} className={(i === 0 ? "ml-[70px]" : "ml-[60px]") + " bg-[#E7EFF6] text-[#163A5A] font-bold px-9 py-2"}>✓</div>
                  ) : (
                    <div key={c.id} className="ml-[60px]"></div>
                  )
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center mt-4">
          {menosCubierta && (
            <div className="bg-[#E7EFF6] border-l-4 border-[#163A5A] p-3 rounded-r-md">
              <p className="text-xs text-[#163A5A]">{menosCubierta.nombre} tiene {menosCubierta.tecnicos.length} técnico(s) habilitado(s) y {abiertosDe(menosCubierta.id)}
                {" "}tickets abiertos. Considera habilitar uno más.</p>
            </div>
          )}

          <div className="ml-12 bg-white border border-gray-200 p-3 rounded-md w-[590px]">
            <p className="text-xs text-gray-600 font-medium">Carga actual = tickets asignados que siguen en curso:
              abierto, en cola, asignado o en atención.</p>
          </div>
        </div>
      </div>
    </SupervisorLayout>
  );
}
