import { useRef, useState } from "react";
import Boton from "../estilo/Boton";
import Campo from "../estilo/Campo";
import Aviso from "../estilo/Aviso";
import Tarjeta from "../estilo/Tarjeta";
import PublicoLayout from "../components/PublicoLayout";
import { leerCampo } from "../services/utilidades";

// Fuerza: 1 punto por cada regla (8+ caracteres, una mayúscula, un número)
function fuerza(clave) {
  return [clave.length >= 8, /[A-Z]/.test(clave), /\d/.test(clave)].filter(Boolean).length;
}
const TEXTO_FUERZA = ["", "Débil", "Media", "Segura"];
const COLOR_FUERZA = ["text-muted", "text-danger", "text-warning", "text-success"];

export default function H1NuevaContrasena() {
  const contenedor = useRef(null);
  const [puntos, setPuntos] = useState(0);
  // Sin endpoint para cambiar la contraseña: se avisa en lugar de simular el guardado
  const [aviso, setAviso] = useState("");
  return (
    <PublicoLayout pagina="">
      <div className="mx-auto w-full max-w-md">
        <div ref={contenedor} onChange={() => setPuntos(fuerza(leerCampo(contenedor.current, "NUEVA CONTRASEÑA")))}>
        <Tarjeta titulo="Nueva contraseña">
          <Campo titulo="NUEVA CONTRASEÑA" tipo="password" valor="" />
          {/* Indicador de fuerza calculado con lo que se escribe */}
          <div className="flex items-center gap-2">
            <span className={`h-1 flex-1 rounded-sm ${puntos >= 1 ? "bg-success" : "bg-border"}`} />
            <span className={`h-1 flex-1 rounded-sm ${puntos >= 2 ? "bg-success" : "bg-border"}`} />
            <span className={`h-1 flex-1 rounded-sm ${puntos >= 3 ? "bg-success" : "bg-border"}`} />
            <span className={`text-[13px] ${COLOR_FUERZA[puntos]}`}>{TEXTO_FUERZA[puntos]}</span>
          </div>
          <Campo titulo="CONFIRMAR" tipo="password" valor="" />
          {aviso && <Aviso tono="warning">{aviso}</Aviso>}
          <div className="grid">
            <Boton onClick={() => setAviso("Función no disponible en esta versión. Contacta a soporte: soporte.campus@ulima.edu.pe")} variante="primario">Guardar contraseña</Boton>
          </div>
        </Tarjeta>
        </div>
      </div>
    </PublicoLayout>
  );
}
