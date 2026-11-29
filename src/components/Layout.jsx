import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import BotonNavegacion from '../estilo/BotonNavegacion.jsx'

// Iniciales para el avatar del header
function iniciales(nombre = "") {
  return nombre.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("")
}

// Layout común: header con usuario/rol, menú lateral según rol y Outlet para la página
export default function Layout() {
  const { usuario, cerrarSesion } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  function salir() {
    cerrarSesion()
    navigate("/login")
  }

  const links = []
  if (usuario?.rol === "SOLICITANTE" || usuario?.rol === "ADMIN") {
    links.push({ to: "/mis-tickets", label: "Mis tickets" })
    links.push({ to: "/tickets/nuevo", label: "Nuevo ticket" })
  }
  if (usuario?.rol === "TECNICO") {
    links.push({ to: "/bandeja", label: "Bandeja" })
  }
  if (usuario?.rol === "ADMIN") {
    links.push({ to: "/cola", label: "Cola de atención" })
    links.push({ to: "/categorias", label: "Categorías" })
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex min-h-[60px] flex-wrap items-center gap-5 bg-primary px-6 py-3 text-white">
        <strong className="flex items-center gap-3">
          <span className="h-5 w-5 rounded-sm bg-white" />
          Mesa de Ayuda · Ulima
        </strong>
        <div className="ml-auto text-right text-xs">
          {usuario?.nombre}
          <p className="text-[10px]">{usuario?.rol}</p>
        </div>
        <span className="rounded-sm bg-accent p-2 text-xs">{iniciales(usuario?.nombre)}</span>
      </header>

      <div className="flex flex-1 flex-col md:flex-row">
        <aside className="flex shrink-0 flex-col border-r border-border bg-white p-3 md:w-[236px]">
          <p className="px-3 py-3 text-[11px] text-muted">MENÚ</p>
          <nav className="grid grid-cols-2 md:block">
            {links.map((l) => (
              <BotonNavegacion key={l.to} onClick={() => navigate(l.to)} activo={pathname === l.to}>
                {l.label}
              </BotonNavegacion>
            ))}
          </nav>
          <div className="mt-auto border-t border-border pt-2">
            <BotonNavegacion onClick={salir}>Cerrar sesión</BotonNavegacion>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 lg:px-8">
            <Outlet />
          </main>
          <footer className="flex min-h-11 items-center border-t border-border bg-white px-6 py-3 text-[11px] text-muted">
            Mesa de Ayuda de Servicios del Campus · Universidad de Lima
          </footer>
        </div>
      </div>
    </div>
  )
}
