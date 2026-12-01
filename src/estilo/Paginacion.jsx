import Boton from "./Boton";

// Pie de tabla con paginación real.
// pagina: página actual · paginas: total · onCambiar(n): cambia de página
// children: texto de la izquierda ("Mostrando X de Y …")
export default function Paginacion({ children, pagina = 1, paginas = 1, onCambiar = () => {} }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-b-sm border border-t-0 border-border bg-white px-4 py-3 text-[13px] text-muted">
      <span>{children}</span>
      <div data-acciones className="flex flex-wrap items-center gap-2">
        <Boton variante="secundario" disabled={pagina <= 1} onClick={() => onCambiar(pagina - 1)}>Anterior</Boton>
        {Array.from({ length: paginas }, (_, i) => i + 1).map((n) => (
          <Boton key={n} variante={n === pagina ? "primario" : "secundario"} aria-current={n === pagina ? "page" : undefined} onClick={() => onCambiar(n)}>
            {n}
          </Boton>
        ))}
        <Boton variante="secundario" disabled={pagina >= paginas} onClick={() => onCambiar(pagina + 1)}>Siguiente</Boton>
      </div>
    </div>
  );
}
