import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Boton from "../estilo/Boton";
import Campo from "../estilo/Campo";
import Aviso from "../estilo/Aviso";
import Tarjeta from "../estilo/Tarjeta";
import PublicoLayout from "../components/PublicoLayout";

export default function H1RecuperarContrasena() {
  const navigate = useNavigate();
  // El backend no tiene endpoint de recuperación: se avisa en lugar de simular el envío
  const [aviso, setAviso] = useState("");
  return (
    <PublicoLayout pagina="">
      <div className="mx-auto w-full max-w-[680px]">
        <Tarjeta>
          <ol className="flex items-center gap-3 text-[13px] text-muted">
            <li className="flex items-center gap-2 text-primary">
              <span className="flex h-6 w-6 items-center justify-center rounded-sm bg-primary text-xs text-white">1</span>
              Tu correo
            </li>
            <li className="h-px flex-1 bg-border" />
            <li className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-sm border border-border text-xs">2</span>
              Enlace enviado
            </li>
            <li className="h-px flex-1 bg-border" />
            <li className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-sm border border-border text-xs">3</span>
              Nueva contraseña
            </li>
          </ol>
          <h1 className="text-xl font-semibold">Recuperar mi contraseña</h1>
          <p className="text-[13px] text-muted">
            Te enviaremos un enlace de restablecimiento válido por 30 minutos.
          </p>
          <Campo
            titulo="CORREO INSTITUCIONAL"
            valor=""
            placeholder="nombre@aloe.ulima.edu.pe"
            ayuda="Si la cuenta existe recibirás el enlace; por seguridad no informamos lo contrario."
          />
          {aviso && <Aviso tono="warning">{aviso}</Aviso>}
          <div data-acciones className="flex flex-wrap items-center gap-3">
            <Boton onClick={() => setAviso("Función no disponible en esta versión. Contacta a soporte: soporte.campus@ulima.edu.pe")} variante="primario">Enviar enlace</Boton>
            <Boton onClick={() => navigate("/h1/iniciar-sesion")} variante="terciario">Volver a iniciar sesión</Boton>
          </div>
        </Tarjeta>
      </div>
    </PublicoLayout>
  );
}
