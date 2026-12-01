import { useEffect, useState } from "react";
import Campo from "../estilo/Campo";
import Aviso from "../estilo/Aviso";
import Tarjeta from "../estilo/Tarjeta";
import TituloPagina from "../estilo/TituloPagina";
import PublicoLayout from "../components/PublicoLayout";
import { useAuth } from "../context/AuthContext";
import { getTickets } from "../services/api";
import { esActivo } from "../services/utilidades";

export default function H1MensajesAcceso() {
  const { usuario } = useAuth();
  // Tickets abiertos reales del usuario de la sesión (null = sin dato)
  const [abiertos, setAbiertos] = useState(null);

  useEffect(() => {
    if (!usuario) return;
    const filtro = usuario.rol === "TECNICO" ? { idTecnico: usuario.id } : { idSolicitante: usuario.id };
    getTickets(filtro)
      .then((t) => setAbiertos(t.filter(esActivo).length))
      .catch(() => setAbiertos(null));
  }, [usuario]);

  const bienvenida = usuario
    ? `Te damos la bienvenida, ${usuario.nombre.split(" ")[0]}.${abiertos !== null ? ` Tienes ${abiertos} ${abiertos === 1 ? "ticket abierto" : "tickets abiertos"}.` : ""}`
    : "Te damos la bienvenida. Inicia sesión para ver tus tickets abiertos.";
  return (
    <PublicoLayout pagina="">
      <TituloPagina
        titulo="Mensajes del formulario de acceso"
        descripcion=""
      ></TituloPagina>
      <div className="grid gap-6 lg:grid-cols-3">
        <Tarjeta titulo="Error de credenciales">
          <Aviso tono="danger">
            Correo o contraseña incorrectos.
          </Aviso>
          <Campo
            titulo="CONTRASEÑA"
            tipo="password"
            valor=""
            error={true}
            ayuda="Verifica tus datos e inténtalo otra vez."
          />
        </Tarjeta>
        <Tarjeta titulo="Cuenta bloqueada">
          <Aviso tono="warning">
            Cuenta bloqueada. Contacta a soporte: soporte.campus@ulima.edu.pe
          </Aviso>
        </Tarjeta>
        <Tarjeta titulo="Sesión">
          <button type="button" disabled className="min-h-10 w-full rounded-sm bg-primary-dark px-4 py-2 text-[15px] font-medium text-white">
            Ingresando…
          </button>
          <p className="text-[13px] text-muted">
            Campos y enlaces quedan deshabilitados mientras se valida la sesión.
          </p>
          <Aviso tono="success">
            {bienvenida}
          </Aviso>
        </Tarjeta>
      </div>
    </PublicoLayout>
  );
}
