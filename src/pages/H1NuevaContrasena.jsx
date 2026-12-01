import { useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Boton from "../estilo/Boton";
import Campo from "../estilo/Campo";
import Aviso from "../estilo/Aviso";
import Tarjeta from "../estilo/Tarjeta";
import PublicoLayout from "../components/PublicoLayout";
import { recuperarPassword } from "../services/api";
import { leerCampo, validarPassword } from "../services/utilidades";

// Fuerza: 1 punto por cada regla (8+ caracteres, una mayúscula, un número)
function fuerza(clave) {
  return [clave.length >= 8, /[A-Z]/.test(clave), /\d/.test(clave)].filter(Boolean).length;
}
const TEXTO_FUERZA = ["", "Débil", "Media", "Segura"];
const COLOR_FUERZA = ["text-muted", "text-danger", "text-warning", "text-success"];

export default function H1NuevaContrasena() {
  const navigate = useNavigate();
  const contenedor = useRef(null);
  const [puntos, setPuntos] = useState(0);
  // Email que viene del paso 1 (por la URL)
  const [params] = useSearchParams();
  const email = params.get("email") ?? "";
  const [error, setError] = useState(email ? "" : "Falta el correo de la cuenta. Vuelve a empezar desde «¿Olvidaste tu contraseña?».");
  const [enviando, setEnviando] = useState(false);

  // Valida la regla (8+ caracteres, una mayúscula y un número) antes de llamar al API
  async function guardar() {
    const nueva = leerCampo(contenedor.current, "NUEVA CONTRASEÑA");
    const confirmacion = leerCampo(contenedor.current, "CONFIRMAR");
    if (!email) return;
    const errorNueva = validarPassword(nueva);
    if (errorNueva) return setError(errorNueva);
    if (confirmacion !== nueva) return setError("Las contraseñas no coinciden.");
    setEnviando(true);
    setError("");
    try {
      await recuperarPassword(email, nueva);
      // El login muestra el mensaje en verde y deja el correo escrito
      navigate("/h1/iniciar-sesion", { state: { mensaje: "Contraseña actualizada, ya puedes iniciar sesión.", email } });
    } catch (e) {
      setError(e.status === 404 ? "No encontramos una cuenta con ese correo. Vuelve al paso 1 y revísalo." : e.message);
      setEnviando(false);
    }
  }
  return (
    <PublicoLayout pagina="">
      <div className="mx-auto w-full max-w-md">
        <div ref={contenedor} onChange={() => setPuntos(fuerza(leerCampo(contenedor.current, "NUEVA CONTRASEÑA")))}>
        <Tarjeta titulo="Nueva contraseña">
          {email && <p className="text-[13px] text-muted">Cuenta: {email}</p>}
          <Campo titulo="NUEVA CONTRASEÑA" tipo="password" valor="" ayuda="Mínimo 8 caracteres, con una mayúscula y un número." />
          {/* Indicador de fuerza calculado con lo que se escribe */}
          <div className="flex items-center gap-2">
            <span className={`h-1 flex-1 rounded-sm ${puntos >= 1 ? "bg-success" : "bg-border"}`} />
            <span className={`h-1 flex-1 rounded-sm ${puntos >= 2 ? "bg-success" : "bg-border"}`} />
            <span className={`h-1 flex-1 rounded-sm ${puntos >= 3 ? "bg-success" : "bg-border"}`} />
            <span className={`text-[13px] ${COLOR_FUERZA[puntos]}`}>{TEXTO_FUERZA[puntos]}</span>
          </div>
          <Campo titulo="CONFIRMAR" tipo="password" valor="" />
          {error && <Aviso tono="danger">{error}</Aviso>}
          <div className="grid">
            <Boton onClick={guardar} disabled={!email || enviando} variante="primario">{enviando ? "Guardando…" : "Guardar contraseña"}</Boton>
          </div>
        </Tarjeta>
        </div>
      </div>
    </PublicoLayout>
  );
}
