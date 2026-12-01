import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Etiqueta from "../estilo/Etiqueta";
import Boton from "../estilo/Boton";
import Campo from "../estilo/Campo";
import Aviso from "../estilo/Aviso";
import Tarjeta from "../estilo/Tarjeta";
import PublicoLayout from "../components/PublicoLayout";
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
  const [error, setError] = useState("");

  // Paso 3 simulado: valida la regla y vuelve al login. Como no hay endpoint
  // público de restablecimiento, la contraseña NO cambia (se dice en el mensaje).
  function guardar() {
    const nueva = leerCampo(contenedor.current, "NUEVA CONTRASEÑA");
    const confirmacion = leerCampo(contenedor.current, "CONFIRMAR");
    const errorNueva = validarPassword(nueva);
    if (errorNueva) return setError(errorNueva);
    if (confirmacion !== nueva) return setError("Las contraseñas no coinciden.");
    navigate("/h1/iniciar-sesion", {
      state: {
        mensaje: "Recuperación completada (demostración). En esta versión la contraseña no se cambia por correo: para cambiarla, inicia sesión y ve a Mi cuenta.",
      },
    });
  }
  return (
    <PublicoLayout pagina="">
      <div className="mx-auto w-full max-w-md">
        <div ref={contenedor} onChange={() => setPuntos(fuerza(leerCampo(contenedor.current, "NUEVA CONTRASEÑA")))}>
        <Tarjeta titulo="Nueva contraseña">
          <Etiqueta tono="muted">Demostración</Etiqueta>
          <Campo titulo="NUEVA CONTRASEÑA" tipo="password" valor="" />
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
            <Boton onClick={guardar} variante="primario">Guardar contraseña</Boton>
          </div>
        </Tarjeta>
        </div>
      </div>
    </PublicoLayout>
  );
}
