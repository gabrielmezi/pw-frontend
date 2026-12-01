import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { crearAmbiente } from "../services/api";

export default function H2NuevoAmbiente() {
  const navigate = useNavigate();
  // Modelo Ambiente: solo nombre y ubicacion
  const [nombre, setNombre] = useState("");
  const [ubicacion, setUbicacion] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  async function guardar() {
    if (!nombre.trim()) {
      setError("El nombre es obligatorio.");
      return;
    }
    setEnviando(true);
    setError("");
    try {
      await crearAmbiente({ nombre: nombre.trim(), ubicacion: ubicacion.trim() || null });
      navigate("/h2/ambientes");
    } catch (e) {
      setError(e.message);
      setEnviando(false);
    }
  }

  return (
    <div className="flex items-center ml-[550px] mt-[200px] bg-[#F4F6F8]">
      <div>
        <p className="text-xs text-gray-500 font-bold">MODAL · NUEVO AMBIENTE</p>
        <div className="mt-4 flex bg-white border-l border-r border-t shadow-md border-[#D6DEE5] p-2 rounded-sm">
          <div>
            <p className="text-xl font-bold">Nuevo ambiente</p>
            <p className="mt-2 text-xs text-gray-500 font-bold">NOMBRE</p>
            <input className="mt-4 border border-gray-300 p-2 rounded-sm" placeholder="Nombre" id="Nombre" type="text"
              value={nombre} onChange={(e) => setNombre(e.target.value)} />
            <p className="mt-4 text-xs text-gray-500 font-bold">UBICACIÓN</p>
            <input className="mt-2 border border-gray-300 p-2 rounded-sm" placeholder="Ubicación" id="Ubicación" type="text"
              value={ubicacion} onChange={(e) => setUbicacion(e.target.value)} />
            {error && <p className="mt-2 text-xs text-[#B4322B]">{error}</p>}

          </div>

        </div>

        <div className="flex bg-white border-l border-r border-b border-md border-[#D6DEE5] shadow-md p-2 rounded-sm">
          <button type="button" onClick={() => navigate("/h2/ambientes")}
          className="ml-[150px] font-bold text-[#22537D] border border-[#22537D] rounded-md px-3 py-[5px] hover:text-[#1A4264] hover:bg-[#F0F4F8] hover:border-[#1A4264]" id="Cancelar">Cancelar</button>
          <button type="button" onClick={guardar} disabled={enviando} className="ml-2 text-white bg-[#22537D] border border-[#22537D] rounded-md px-3 py-[5px] hover:text-white hover:bg-[#1A4264] hover:border-[#1A4264]" id="GuardarAmbiente">{enviando ? "Guardando…" : "Guardar ambiente"}</button>

        </div>
      </div>
    </div>
  );
}
