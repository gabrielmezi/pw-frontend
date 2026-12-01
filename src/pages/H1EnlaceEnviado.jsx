import { useState } from "react";
import Boton from "../estilo/Boton";
import Aviso from "../estilo/Aviso";
import Tarjeta from "../estilo/Tarjeta";
import PublicoLayout from "../components/PublicoLayout";

export default function H1EnlaceEnviado() {
  // Sin endpoint de recuperación: no se reenvía nada, solo se informa
  const [aviso, setAviso] = useState("");
  return (
    <PublicoLayout pagina="">
      <div className="mx-auto w-full max-w-md">
        <Tarjeta>
          <div className="flex h-10 w-10 items-center justify-center rounded-sm border border-success bg-success/10 text-2xl font-semibold text-success">✓</div>
          <h1 className="text-xl font-semibold">Revisa tu correo</h1>
          <p className="text-muted">
            El enlace de restablecimiento se envía a tu correo institucional y
            vence en 30 minutos.
          </p>
          {aviso && <Aviso tono="warning">{aviso}</Aviso>}
          <Boton variante="terciario" onClick={() => setAviso("Función no disponible en esta versión. Contacta a soporte: soporte.campus@ulima.edu.pe")}>
            Reenviar enlace
          </Boton>
        </Tarjeta>
      </div>
    </PublicoLayout>
  );
}
