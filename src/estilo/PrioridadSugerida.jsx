import Etiqueta from "./Etiqueta";

// Campo de solo lectura con la prioridad que sugiere la categoría elegida.
// texto / tono: los de la prioridad (PRIORIDADES de utilidades); sin texto muestra un guion.
export default function PrioridadSugerida({ texto, tono = "danger", detalle = "Sugerida por la subcategoría" }) {
  return (
    <div className="flex min-w-0 flex-col gap-2 text-[12px] text-muted">
      <span>PRIORIDAD SUGERIDA</span>
      <div className="flex min-h-10 flex-wrap items-center gap-2 rounded-sm border border-border bg-background px-3 py-2 text-[15px]">
        {texto ? <Etiqueta tono={tono}>{texto}</Etiqueta> : <span>—</span>}
        <span className="text-[13px] text-muted">{detalle}</span>
      </div>
    </div>
  );
}
