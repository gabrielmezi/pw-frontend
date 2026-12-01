import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import BotonNavegacion from "../estilo/BotonNavegacion";
import { useAuth } from "../context/AuthContext.jsx";
import { getTickets } from "../services/api.js";
import { esHoy, idDesdeCodigo, iniciales, rutaDetalle, textoRol, nombreCompleto } from "../services/utilidades.js";

export default function TecnicoLayout({ children, pagina }) {
  const navigate = useNavigate();
  const { usuario, cerrarSesion } = useAuth();

  // Limpia la sesión (estado + localStorage) y vuelve al login
  function salir() {
    cerrarSesion();
    navigate("/h1/iniciar-sesion");
  }

  // Buscador de la cabecera: Enter con un código TCK-AAAA-NNNNN abre ese ticket
  const [codigo, setCodigo] = useState("");
  function buscarTicket(e) {
    if (e.key !== "Enter") return;
    const idTicket = idDesdeCodigo(codigo);
    if (!idTicket) return;
    setCodigo("");
    navigate(rutaDetalle(usuario, idTicket));
  }
  // Nombres + apellidos del usuario de la sesión
  const nombre = nombreCompleto(usuario) || "Visitante";
  // Contadores reales de la bandeja del técnico (null = aún sin datos)
  const [conteo, setConteo] = useState(null);

  useEffect(() => {
    if (!usuario) return;
    async function cargarConteo() {
      try {
        const tickets = await getTickets({ idTecnico: usuario.id });
        const asignados = tickets.filter((t) => t.estado === "ASIGNADO").length;
        const enAtencion = tickets.filter((t) => t.estado === "EN_ATENCION").length;
        setConteo({
          // Mi bandeja = todo lo que el técnico tiene pendiente (asignado + en atención)
          bandeja: asignados + enAtencion,
          enAtencion,
          // Cerrados hoy: estado CERRADO y fechaCierre con la fecha de hoy (0 si no hay)
          resueltosHoy: tickets.filter((t) => t.estado === "CERRADO" && esHoy(t.fechaCierre)).length,
        });
      } catch (err) {
        console.error("No se pudieron cargar los contadores:", err.message);
      }
    }
    cargarConteo();
  }, [usuario]);

  return (
    <div className="flex min-h-screen flex-col" data-pagina={pagina}>
      <header className="flex min-h-[60px] flex-wrap items-center gap-5 bg-primary px-6 py-3 text-white">
        <strong className="flex w-[188px] items-center gap-3">
          <span className="h-5 w-5 rounded-sm bg-white" />
          Mesa de Ayuda
        </strong>
        <input
          className="min-w-0 flex-1 rounded-sm border border-white/25 bg-white/10 px-3 py-2 font-mono text-xs placeholder:text-white/80 lg:max-w-md"
          placeholder="⌕ Buscar por código de ticket · TCK-2026-…"
          value={codigo}
          onChange={(e) => setCodigo(e.target.value)}
          onKeyDown={buscarTicket}
        />
        <span className="ml-auto rounded-sm bg-white/10 px-3 py-1 text-[11px]">
          ASIGNADOS A MÍ · {conteo?.bandeja ?? "—"}
        </span>
        <div className="text-right text-xs">
          {nombre}
          <p className="text-[10px]">{textoRol(usuario)}</p>
        </div>
        <span className="rounded-sm bg-accent p-2 text-xs">{iniciales(nombre)}</span>
      </header>
      <div className="flex flex-1 flex-col md:flex-row">
        <aside className="flex shrink-0 flex-col border-r border-border bg-white p-3 md:w-[236px]">
          <p className="px-3 py-3 text-[11px] text-muted">
            ATENCIÓN
          </p>
          <nav
            className="grid grid-cols-2 md:block"
          >
            <BotonNavegacion onClick={() => navigate("/h4/bandeja-tecnico")} activo={pagina === "bandeja"}>
              Mi bandeja<span className="rounded-sm border border-border bg-background px-1 text-[11px]">{conteo?.bandeja ?? "—"}</span>
            </BotonNavegacion>
            <BotonNavegacion onClick={() => navigate("/h5/detalle-atencion")} activo={pagina === "atencion"}>
              En atención<span className="rounded-sm border border-border bg-background px-1 text-[11px]">{conteo?.enAtencion ?? "—"}</span>
            </BotonNavegacion>
            <BotonNavegacion onClick={() => navigate("/h4/bandeja-tecnico")} activo={pagina === "resueltos"}>
              Resueltos hoy<span className="rounded-sm border border-border bg-background px-1 text-[11px]">{conteo?.resueltosHoy ?? "—"}</span>
            </BotonNavegacion>
            <BotonNavegacion onClick={() => navigate("/h5/historial")} activo={pagina === "historial"}>
              Historial
            </BotonNavegacion>
            <BotonNavegacion onClick={() => navigate("/h1/mi-cuenta")} activo={pagina === "cuenta"}>
              Mi cuenta
            </BotonNavegacion>
          </nav>
          <div className="mt-auto border-t border-border pt-2">
            <BotonNavegacion onClick={() => navigate("/h1/mi-cuenta")} >
              Mi cuenta
            </BotonNavegacion>
            <BotonNavegacion onClick={salir} >
              Cerrar sesión
            </BotonNavegacion>
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <main className="mx-auto w-full max-w-[1684px] flex-1 px-4 py-7 lg:px-8">
            {children}
          </main>
          <footer className="flex min-h-11 flex-wrap items-center justify-between gap-2 border-t border-border bg-white px-6 py-3 text-[11px] text-muted">
            <span>
              Mesa de Ayuda de Servicios del Campus · Universidad de Lima
            </span>
            <span>
              soporte.campus@ulima.edu.pe · anexo 30500 · Términos · Privacidad
            </span>
          </footer>
        </div>
      </div>
    </div>
  );
}
