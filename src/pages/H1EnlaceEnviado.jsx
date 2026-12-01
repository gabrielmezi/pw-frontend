import { useNavigate, useSearchParams } from "react-router-dom";
import Boton from "../estilo/Boton";
import Etiqueta from "../estilo/Etiqueta";
import Tarjeta from "../estilo/Tarjeta";
import PublicoLayout from "../components/PublicoLayout";

// Paso 2 de la recuperación (simulado): no se envía ningún correo real.
// "Abrir el enlace" lleva al paso 3 como si se hubiera pulsado el enlace del correo.
export default function H1EnlaceEnviado() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const email = params.get("email");
  return (
    <PublicoLayout pagina="">
      <div className="mx-auto w-full max-w-md">
        <Tarjeta>
          <div className="flex items-center justify-between gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-sm border border-success bg-success/10 text-2xl font-semibold text-success">✓</div>
            <Etiqueta tono="muted">Demostración</Etiqueta>
          </div>
          <h1 className="text-xl font-semibold">Revisa tu correo</h1>
          <p className="text-muted">
            Enviamos el enlace a {email ?? "tu correo institucional"}. Vence en 30 minutos.
          </p>
          <p className="text-[13px] text-muted">
            En esta versión el correo no se envía: usa el botón para continuar con el paso 3.
          </p>
          <div data-acciones className="flex flex-wrap items-center gap-3">
            <Boton variante="primario" onClick={() => navigate(`/h1/nueva-contrasena?email=${encodeURIComponent(email ?? "")}`)}>Abrir el enlace</Boton>
            <Boton variante="terciario" onClick={() => navigate("/h1/recuperar-contrasena")}>Usar otro correo</Boton>
          </div>
        </Tarjeta>
      </div>
    </PublicoLayout>
  );
}
