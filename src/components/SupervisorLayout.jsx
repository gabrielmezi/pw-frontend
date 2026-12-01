import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import BotonNavegacion from "../estilo/BotonNavegacion";
import { useAuth } from "../context/AuthContext.jsx";
import { getAmbientes, getCategorias, getTickets } from "../services/api.js";
import { idDesdeCodigo, iniciales, rutaDetalle, textoRol, nombreCompleto } from "../services/utilidades.js";

export default function SupervisorLayout({ children, pagina }) {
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
  // Contadores reales del panel de supervisión (null = aún sin datos)
  const [conteo, setConteo] = useState(null);

  useEffect(() => {
    if (!usuario) return;
    async function cargarConteo() {
      try {
        const [tickets, categorias, ambientes] = await Promise.all([
          getTickets(),
          getCategorias(),
          getAmbientes(),
        ]);
        const contar = (...estados) => tickets.filter((t) => estados.includes(t.estado)).length;
        setConteo({
          // Sin asignar = tickets que aún no tienen técnico (ABIERTO o EN_COLA)
          sinAsignar: contar("ABIERTO", "EN_COLA"),
          // Cola de atención = lo que lista la pantalla de cola (EN_COLA)
          enCola: contar("EN_COLA"),
          categorias: categorias.length,
          ambientes: ambientes.length,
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
          COLA SIN ASIGNAR · {conteo?.sinAsignar ?? "—"}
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
            SUPERVISIÓN
          </p>
          <nav
            className="grid grid-cols-2 md:block"
          >
            <BotonNavegacion onClick={() => navigate("/h4/cola")} activo={pagina === "cola"}>
              Cola de atención<span className="rounded-sm border border-border bg-background px-1 text-[11px]">{conteo?.enCola ?? "—"}</span>
            </BotonNavegacion>
            <BotonNavegacion onClick={() => navigate("/h2/categorias")} activo={pagina === "categorias"}>
              Categorías<span className="rounded-sm border border-border bg-background px-1 text-[11px]">{conteo?.categorias ?? "—"}</span>
            </BotonNavegacion>
            <BotonNavegacion onClick={() => navigate("/h2/ambientes")} activo={pagina === "ambientes"}>
              Sedes y ambientes<span className="rounded-sm border border-border bg-background px-1 text-[11px]">{conteo?.ambientes ?? "—"}</span>
            </BotonNavegacion>
            <BotonNavegacion onClick={() => navigate("/h2/tecnicos-por-categoria")} activo={pagina === "tecnicos"}>
              Técnicos por categoría
            </BotonNavegacion>
          </nav>
          <div className="mt-auto border-t border-border pt-2">
            <BotonNavegacion onClick={() => navigate("/h1/mi-cuenta")} activo={pagina === "cuenta"}>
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
