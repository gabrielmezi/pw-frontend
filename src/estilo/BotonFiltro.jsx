// Pestaña de filtro compacta (bandeja del técnico): activa en azul primario,
// inactiva con borde gris, como en el mockup 4.5
export default function BotonFiltro({ children, activo = false, ...props }) {
  return (
    <button
      type="button"
      {...props}
      aria-pressed={activo}
      data-activo={activo}
      className="inline-flex min-h-8 items-center rounded-sm border border-border bg-white px-3 text-xs text-muted transition-colors hover:bg-gray-100 hover:text-primary data-[activo=true]:border-primary data-[activo=true]:bg-primary data-[activo=true]:font-medium data-[activo=true]:text-white"
    >
      {children}
    </button>
  );
}
