import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import SupervisorLayout from "../components/SupervisorLayout"
import { actualizarCategoria, crearCategoria, getCategoria } from "../services/api";

// Sin ?id crea una categoría (POST); con ?id edita la existente (PUT)
export default function H2EditarCategoria() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = params.get("id");
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [activa, setActiva] = useState(true);
  const [cargando, setCargando] = useState(Boolean(id));
  const [guardando, setGuardando] = useState(false);
  const [errorNombre, setErrorNombre] = useState(false);
  const [error, setError] = useState("");

  // Solo al editar (?id) se cargan los datos de la categoría
  useEffect(() => {
    if (!id) return;
    let activo = true;
    async function cargar() {
      try {
        const actual = await getCategoria(id);
        if (!activo) return;
        setNombre(actual.nombre);
        setDescripcion(actual.descripcion ?? "");
        setActiva(actual.activa);
      } catch (e) {
        if (activo) setError(e.message);
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => { activo = false; };
  }, [id]);

  async function guardar() {
    if (!nombre.trim()) {
      setErrorNombre(true);
      return;
    }
    setErrorNombre(false);
    setGuardando(true);
    setError("");
    try {
      const data = { nombre: nombre.trim(), descripcion: descripcion.trim() || null, activa };
      if (id) await actualizarCategoria(id, data);
      else await crearCategoria(data);
      navigate("/h2/categorias");
    } catch (e) {
      setError(e.message);
      setGuardando(false);
    }
  }

  const titulo = id ? "Editar categoría" : "Nueva subcategoría";

  return (
    <SupervisorLayout pagina="categorias">
      <div className="flex items-center">
        <div>
          <div className="flex items-center">
            <p className="text-sm text-gray-500">Categorias ·</p>
            <p className="ml-2 text-sm">{titulo}</p>
          </div>

          <h1 className="mt-4 text-2xl font-bold">{titulo}</h1>
          {cargando && <p className="mt-2 text-xs text-gray-500">Cargando categoría…</p>}

          <div className="flex mt-8 w-[800px] p-4 bg-white border-x border-t border-gray-300 rounded-sm shadow-md">
            <div>
              <p className="text-xs text-gray-500">NOMBRE</p>
              <input
                className="mt-2 text-sm border border-gray-300 focus:outline-none focus:placeholder-transparent w-[300px] p-2"
                type="text" placeholder="Escriba su nombre" id="Nombre"
                value={nombre} onChange={(e) => setNombre(e.target.value)} />
              {errorNombre && <p className="mt-2 text-xs text-[#B4322B] ">El nombre es obligatorio.</p>}
            </div>


          </div>

          <div className="bg-white border-x border-b border-gray-300 shadow-md rounded-sm p-4">
            <p className="text-xs text-gray-500">DESCRIPCIÓN</p>
            <input
              className="mt-2 text-sm border border-gray-300 focus:outline-none focus:placeholder-transparent w-[750px] h-[100px]"
              type="text" placeholder="Descripción" id="Descripción" maxLength={240}
              value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />
            <p className="mt-2 text-xs text-gray-500">Se muestra al usuario al elegir la subcategoría. Máximo 240 caracteres
            </p>

            <div className="mt-4 flex items-center">
              <input className="border border-gray-500 rounded-sm w-[15px] h-[15px]" id="CategoríaActiva" type="checkbox"
                checked={activa} onChange={(e) => setActiva(e.target.checked)} />
              <p className="ml-2 text-xs">Categoría activa · disponible al registrar tickets</p>
            </div>
            {error && <p className="mt-2 text-xs text-[#B4322B] ">{error}</p>}
            <button type="button" onClick={guardar} disabled={guardando || cargando}
              className="mt-4 text-sm text-white bg-[#163A5A] rounded-md shadow-md py-2 w-[150px] border border-[#3B6FA8] hover:bg-blue-200 hover:text-black"
              id="GuardarCategoría">{guardando ? "Guardando…" : "Guardar Categoría"}</button>
            <button type="button" onClick={() => navigate("/h2/categorias")}
              className="text-sm ml-2 text-[#3B6FA8] font-bold bg-white rounded-md shadow-md py-2 w-[100px] border border-[#3B6FA8] hover:bg-gray-200 hover:text-black"
              id="Cancelar">Cancelar</button>
          </div>
        </div>

      </div>
    </SupervisorLayout>

  );
}
