import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Boton from "../estilo/Boton";
import Aviso from "../estilo/Aviso";
import Tarjeta from "../estilo/Tarjeta";
import SupervisorLayout from "../components/SupervisorLayout";
import { EtiquetaPrioridad } from "../components/EtiquetasTicket";
import { actualizarCategoria, crearCategoria, getCategoria } from "../services/api";
import { HORAS_POR_PRIORIDAD, PRIORIDADES } from "../services/utilidades";

// Sin ?id crea una categoría (POST); con ?id edita la existente (PUT)
export default function H2EditarCategoria() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = params.get("id");
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [activa, setActiva] = useState(true);
  const [prioridad, setPrioridad] = useState("MEDIA");
  // Horas como texto del input; vacío = usar el de la prioridad
  const [tiempo, setTiempo] = useState("");
  const [errorTiempo, setErrorTiempo] = useState("");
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
        setPrioridad(actual.prioridad ?? "MEDIA");
        setTiempo(actual.tiempoEsperado != null ? String(actual.tiempoEsperado) : "");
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
    // Validación en línea: nombre obligatorio y tiempo esperado entero > 0 (si se indica)
    const faltaNombre = !nombre.trim();
    const horas = tiempo.trim() === "" ? null : Number(tiempo);
    const tiempoInvalido = horas !== null && (!Number.isInteger(horas) || horas <= 0);
    setErrorNombre(faltaNombre);
    setErrorTiempo(tiempoInvalido ? "Debe ser un número entero mayor que cero." : "");
    const marcados = Number(faltaNombre) + Number(tiempoInvalido);
    if (marcados > 0) {
      setError(`revisa ${marcados === 1 ? "el campo marcado" : `los ${marcados} campos marcados`}.`);
      return;
    }
    setGuardando(true);
    setError("");
    try {
      const data = { nombre: nombre.trim(), descripcion: descripcion.trim() || null, activa, prioridad, tiempoEsperado: horas };
      if (id) await actualizarCategoria(id, data);
      else await crearCategoria(data);
      navigate("/h2/categorias");
    } catch (e) {
      setError(e.message);
      setGuardando(false);
    }
  }

  const titulo = id ? "Editar categoría" : "Nueva categoría";
  // Campos controlados con el mismo estilo que Campo / AreaTexto de estilo/
  const claseCampo = "w-full rounded-sm border border-border bg-white px-3 py-2 text-[15px] text-ink";

  return (
    <SupervisorLayout pagina="categorias">
      <p className="mb-2 text-xs text-muted">
        Categorías · <span className="text-ink">{titulo}</span>
      </p>
      <h1 className="mb-6 text-[28px] leading-8 font-semibold">{titulo}</h1>
      {error && <div className="mb-4"><Aviso tono="danger">No se pudo guardar: {error}</Aviso></div>}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2.6fr)_minmax(260px,1fr)]">
        <Tarjeta>
          {cargando && <p className="text-[13px] text-muted">Cargando categoría…</p>}
          <label className="flex min-w-0 flex-col gap-2 text-[12px] text-muted">
            <span>NOMBRE</span>
            <input
              className={`${claseCampo} min-h-10 ${errorNombre ? "border-danger" : ""}`}
              type="text"
              placeholder="Audiovisuales"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
            />
            {errorNombre && <span className="text-[13px] text-danger">El nombre es obligatorio.</span>}
          </label>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-2 text-[12px] text-muted">
              <span>PRIORIDAD POR DEFECTO</span>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Prioridad por defecto">
                {Object.entries(PRIORIDADES).map(([clave, { texto }]) => (
                  <button
                    key={clave}
                    type="button"
                    role="radio"
                    aria-checked={prioridad === clave}
                    onClick={() => setPrioridad(clave)}
                    className={`min-h-10 rounded-sm border px-3 text-[13px] ${prioridad === clave ? "" : "border-border bg-white text-muted hover:bg-gray-100"}`}
                  >
                    {prioridad === clave ? <EtiquetaPrioridad prioridad={clave} /> : texto}
                  </button>
                ))}
              </div>
            </div>
            <label className="flex min-w-0 flex-col gap-2 text-[12px] text-muted">
              <span>TIEMPO ESPERADO (HORAS)</span>
              <input
                className={`${claseCampo} min-h-10 ${errorTiempo ? "border-danger" : ""}`}
                type="number"
                min="1"
                step="1"
                placeholder={String(HORAS_POR_PRIORIDAD[prioridad])}
                value={tiempo}
                onChange={(e) => setTiempo(e.target.value)}
              />
              <span className={`text-[13px] ${errorTiempo ? "text-danger" : ""}`}>
                {errorTiempo || `Vacío = ${HORAS_POR_PRIORIDAD[prioridad]} h, el de la prioridad ${PRIORIDADES[prioridad].texto.toLowerCase()}.`}
              </span>
            </label>
          </div>
          <label className="flex min-w-0 flex-col gap-2 text-[12px] text-muted">
            <span>DESCRIPCIÓN</span>
            <textarea
              className={`${claseCampo} min-h-24`}
              placeholder="Proyectores, parlantes y pantallas"
              maxLength={240}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
            />
            <span className="flex justify-between gap-3 text-[13px]">
              <span>Se muestra al usuario al elegir la subcategoría.</span>
              <span>{descripcion.length} / 240</span>
            </span>
          </label>
          <label className="flex items-center gap-2 text-[13px]">
            <input type="checkbox" className="h-4 w-4 accent-primary" checked={activa} onChange={(e) => setActiva(e.target.checked)} />
            Categoría activa · disponible al registrar tickets
          </label>
          <div data-acciones className="flex flex-wrap items-center gap-3">
            <Boton variante="primario" onClick={guardar} disabled={guardando || cargando}>{guardando ? "Guardando…" : "Guardar categoría"}</Boton>
            <Boton variante="secundario" onClick={() => navigate("/h2/categorias")}>Cancelar</Boton>
          </div>
        </Tarjeta>
        <aside className="space-y-6">
          <Tarjeta titulo="Efecto del tiempo esperado">
            <p className="text-[13px] text-muted">
              El tiempo esperado define cuándo un ticket de esta categoría aparece como fuera de plazo en
              la cola y en la bandeja, mientras conserve la prioridad por defecto. Si el supervisor cambia
              la prioridad de un ticket, se usa el tiempo de esa prioridad.
            </p>
            <div className="border-t border-border pt-3 text-[13px]">
              <p className="mb-1 text-[11px] font-medium text-muted">REFERENCIA ACTUAL</p>
              <p>Crítica 2 h · Alta 8 h · Media 24 h · Baja 72 h hábiles</p>
            </div>
          </Tarjeta>
        </aside>
      </div>
    </SupervisorLayout>
  );
}
