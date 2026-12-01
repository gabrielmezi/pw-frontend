import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Boton from "../estilo/Boton";
import Aviso from "../estilo/Aviso";
import Modal from "../estilo/Modal";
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

  // Campos controlados con el mismo estilo que Campo de estilo/
  const claseCampo = "min-h-10 w-full rounded-sm border border-border bg-white px-3 py-2 text-[15px] text-ink";

  return (
    <Modal volverTo="/h2/ambientes" titulo="Nuevo ambiente">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="flex min-w-0 flex-col gap-2 text-[12px] text-muted">
          <span>NOMBRE</span>
          <input className={`${claseCampo} font-mono font-medium`} placeholder="H-212" type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} />
        </label>
        <label className="flex min-w-0 flex-col gap-2 text-[12px] text-muted">
          <span>UBICACIÓN</span>
          <input className={claseCampo} placeholder="H · piso 2" type="text" value={ubicacion} onChange={(e) => setUbicacion(e.target.value)} />
        </label>
      </div>
      {error && <Aviso tono="danger">{error}</Aviso>}
      <div data-acciones className="flex flex-wrap items-center justify-end gap-3">
        <Boton variante="secundario" onClick={() => navigate("/h2/ambientes")}>Cancelar</Boton>
        <Boton variante="primario" onClick={guardar} disabled={enviando}>{enviando ? "Guardando…" : "Guardar ambiente"}</Boton>
      </div>
    </Modal>
  );
}
