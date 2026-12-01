import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Boton from "../estilo/Boton";
import Campo from "../estilo/Campo";
import Aviso from "../estilo/Aviso";
import Tarjeta from "../estilo/Tarjeta";
import Etiqueta from "../estilo/Etiqueta";
import PublicoLayout from "../components/PublicoLayout";
import { esCorreoInstitucional, leerCampo } from "../services/utilidades";

export default function H1RecuperarContrasena() {
  const navigate = useNavigate();
  // Sin endpoint de recuperación: el flujo se simula (no se envía ningún correo)
  const formulario = useRef(null);
  const [error, setError] = useState("");

  function enviar() {
    const email = leerCampo(formulario.current, "CORREO INSTITUCIONAL");
    if (!esCorreoInstitucional(email)) {
      setError("Usa tu correo institucional (@ulima.edu.pe).");
      return;
    }
    navigate(`/h1/enlace-enviado?email=${encodeURIComponent(email)}`);
  }
  return (
    <PublicoLayout pagina="">
      <div ref={formulario} className="mx-auto w-full max-w-[680px]">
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
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-semibold">Recuperar mi contraseña</h1>
            <Etiqueta tono="muted">Demostración</Etiqueta>
          </div>
          <p className="text-[13px] text-muted">
            Te enviaremos un enlace de restablecimiento válido por 30 minutos.
          </p>
          <Campo
            titulo="CORREO INSTITUCIONAL"
            valor=""
            placeholder="nombre@aloe.ulima.edu.pe"
            ayuda="Si la cuenta existe recibirás el enlace; por seguridad no informamos lo contrario."
          />
          {error && <Aviso tono="danger">{error}</Aviso>}
          <div data-acciones className="flex flex-wrap items-center gap-3">
            <Boton onClick={enviar} variante="primario">Enviar enlace</Boton>
            <Boton onClick={() => navigate("/h1/iniciar-sesion")} variante="terciario">Volver a iniciar sesión</Boton>
          </div>
        </Tarjeta>
      </div>
    </PublicoLayout>
  );
}
