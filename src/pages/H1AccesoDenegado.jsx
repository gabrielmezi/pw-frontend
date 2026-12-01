import { useNavigate } from "react-router-dom";
import Boton from "../estilo/Boton";
import UsuarioLayout from "../components/UsuarioLayout";
import TecnicoLayout from "../components/TecnicoLayout";
import SupervisorLayout from "../components/SupervisorLayout";
import PublicoLayout from "../components/PublicoLayout";
import { useAuth } from "../context/AuthContext";
import { ROLES, rutaInicio } from "../services/utilidades";

// Layout del rol de la sesión (sin sesión, el público)
const LAYOUT_POR_ROL = {
  SOLICITANTE: UsuarioLayout,
  TECNICO: TecnicoLayout,
  ADMIN: SupervisorLayout,
};

export default function H1AccesoDenegado() {
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const Layout = LAYOUT_POR_ROL[usuario?.rol] ?? PublicoLayout;
  const rol = ROLES[usuario?.rol]?.toLowerCase() ?? "visitante";
  return (
    <Layout pagina="">
      <div className="mx-auto mt-24 max-w-2xl rounded-sm border border-border bg-white p-10 text-center">
        <span className="inline-flex h-10 w-12 items-center justify-center rounded-sm border border-danger bg-red-50 font-semibold text-danger">
          403
        </span>
        <h1 className="mt-4 text-xl font-semibold">
          No tienes permiso para ver esta página
        </h1>
        <p className="mt-2 text-[13px] text-muted">
          Tu cuenta tiene el rol de {rol}. La cola, la asignación y el
          catálogo de servicios son exclusivos del supervisor; la bandeja y la
          atención, del técnico. Si necesitas ese acceso, solicítalo a
          Infraestructura y Servicios.
        </p>
        <div data-acciones className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Boton onClick={() => navigate(rutaInicio(usuario))} variante="primario">{usuario ? "Ir a mi panel" : "Iniciar sesión"}</Boton>
        </div>
      </div>
    </Layout>
  );
}
