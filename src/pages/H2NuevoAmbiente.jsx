import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Boton from "../estilo/Boton";
import Aviso from "../estilo/Aviso";
import Modal from "../estilo/Modal";
import { crearAmbiente } from "../services/api";

// Tipos sugeridos en el campo TIPO (se puede escribir otro)
const TIPOS = ["Aula", "Aula magna", "Laboratorio", "Auditorio", "Biblioteca", "Oficina"];

// Campos controlados con el mismo estilo que Campo de estilo/
const CLASE_CAMPO = "min-h-10 w-full rounded-sm border bg-white px-3 py-2 text-[15px] text-ink";

// Entero >= 0 opcional: "" es válido (no se envía)
const esEnteroValido = (texto) => texto.trim() === "" || (Number.isInteger(Number(texto)) && Number(texto) >= 0);

export default function H2NuevoAmbiente() {
  const navigate = useNavigate();
  // Modelo Ambiente: nombre (código), tipo, pabellón, piso, capacidad, ubicación y sede
  const [valores, setValores] = useState({ nombre: "", tipo: "", pabellon: "", piso: "", capacidad: "", ubicacion: "" });
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  const cambiar = (campo) => (e) => setValores((v) => ({ ...v, [campo]: e.target.value }));
  const texto = (valor) => valor.trim() || null;
  const entero = (valor) => (valor.trim() === "" ? null : Number(valor));

  async function guardar() {
    const encontrados = {};
    if (!valores.nombre.trim()) encontrados.nombre = "El código es obligatorio.";
    if (!esEnteroValido(valores.piso)) encontrados.piso = "Debe ser un número entero mayor o igual a cero.";
    if (!esEnteroValido(valores.capacidad)) encontrados.capacidad = "Debe ser un número entero mayor o igual a cero.";
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) {
      setError("Revisa los campos marcados.");
      return;
    }
    setEnviando(true);
    setError("");
    try {
      // La sede la completa el API (por defecto, Campus Monterrico)
      await crearAmbiente({
        nombre: valores.nombre.trim(),
        tipo: texto(valores.tipo),
        pabellon: texto(valores.pabellon),
        piso: entero(valores.piso),
        capacidad: entero(valores.capacidad),
        ubicacion: texto(valores.ubicacion),
      });
      navigate("/h2/ambientes");
    } catch (e) {
      setError(e.message);
      setEnviando(false);
    }
  }

  // Campo con título, borde rojo y mensaje cuando tiene error
  function campo(clave, titulo, { className = "", ...props } = {}) {
    return (
      <label className="flex min-w-0 flex-col gap-2 text-[12px] text-muted">
        <span>{titulo}</span>
        <input
          className={`${CLASE_CAMPO} ${errores[clave] ? "border-danger" : "border-border"} ${className}`}
          value={valores[clave]}
          onChange={cambiar(clave)}
          {...props}
        />
        {errores[clave] && <span className="text-[13px] text-danger">{errores[clave]}</span>}
      </label>
    );
  }

  return (
    <Modal volverTo="/h2/ambientes" titulo="Nuevo ambiente">
      <div className="grid gap-5 sm:grid-cols-2">
        {campo("nombre", "CÓDIGO", { placeholder: "H-212", className: "font-mono font-medium" })}
        {campo("tipo", "TIPO", { placeholder: "Laboratorio", list: "tipos-ambiente" })}
        {campo("pabellon", "PABELLÓN", { placeholder: "H" })}
        {campo("piso", "PISO", { type: "number", min: "0", step: "1", placeholder: "2" })}
        {campo("capacidad", "CAPACIDAD", { type: "number", min: "0", step: "1", placeholder: "30" })}
        {campo("ubicacion", "UBICACIÓN (OPCIONAL)", { placeholder: "Junto a la escalera central" })}
      </div>
      <datalist id="tipos-ambiente">
        {TIPOS.map((t) => <option key={t} value={t} />)}
      </datalist>
      {error && <Aviso tono="danger">{error}</Aviso>}
      <div data-acciones className="flex flex-wrap items-center justify-end gap-3">
        <Boton variante="secundario" onClick={() => navigate("/h2/ambientes")}>Cancelar</Boton>
        <Boton variante="primario" onClick={guardar} disabled={enviando}>{enviando ? "Guardando…" : "Guardar ambiente"}</Boton>
      </div>
    </Modal>
  );
}
