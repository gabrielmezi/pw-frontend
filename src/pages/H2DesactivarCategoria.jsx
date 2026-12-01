import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { desactivarCategoria, getCategoria, getTickets } from "../services/api";
import { esActivo } from "../services/utilidades";

export default function H2DesactivarCategoria() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = params.get("id");
  const [categoria, setCategoria] = useState(null);
  const [abiertos, setAbiertos] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(id ? "" : "No se indicó la categoría a desactivar.");

  useEffect(() => {
    if (!id) return;
    let activo = true;
    async function cargar() {
      try {
        const [c, t] = await Promise.all([getCategoria(id), getTickets({ idCategoria: id })]);
        if (!activo) return;
        setCategoria(c);
        setAbiertos(t.filter(esActivo).length);
      } catch (e) {
        if (activo) setError(e.message);
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => { activo = false; };
  }, [id]);

  // DELETE /categorias/:id (el API la marca como inactiva)
  async function desactivar() {
    setEnviando(true);
    setError("");
    try {
      await desactivarCategoria(id);
      navigate("/h2/categorias");
    } catch (e) {
      setError(e.message);
      setEnviando(false);
    }
  }

  return (
    <div className="flex items-center ml-[550px] mt-[200px] bg-[#F4F6F8]">
      <div className="bg-white p-4 border border-gray-300 shadow-md rounded-sm">
        <div>
          <p className="text-2xl font-bold">Desactivar {categoria ? categoria.nombre : "categoría"}</p>
          {cargando && id && <p className="mt-4 w-[500px]">Cargando…</p>}
          {categoria && (
            <div className="mt-4 bg-yellow-100 border border-[#B7791F] text-[#B7791F] p-2 w-[500px]">
              <p>
                {abiertos > 0
                  ? `Esta categoría tiene ${abiertos} tickets abiertos. Los tickets en curso continuarán su atención.`
                  : "Esta categoría no tiene tickets abiertos."}
              </p>
            </div>
          )}
          <p className="mt-4 w-[500px]">Al desactivarla, la comunidad no podrá registrar nuevos tickets en esta categoría.</p>
          {error && <p className="mt-4 w-[500px] text-[#B4322B]">{error}</p>}
        </div>

        <button type="button" onClick={() => navigate("/h2/categorias")}
          className="mt-4 font-bold text-[#22537D] border border-[#22537D] rounded-sm px-3 py-[10px] hover:text-[#1A4264] hover:bg-[#F0F4F8] hover:border-[#1A4264]" id="Cancelar">Cancelar</button>

        <button type="button" onClick={desactivar} disabled={!categoria || enviando} className="ml-4 text-white bg-[#B4322B] px-3 py-[10px] rounded-sm hover:bg-red-800">{enviando ? "Desactivando…" : "Desactivar Categoría"}</button>

      </div>
    </div>
  );
}
