import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Boton from "../estilo/Boton";
import Aviso from "../estilo/Aviso";
import Campo from "../estilo/Campo";
import Etiqueta from "../estilo/Etiqueta";
import Tarjeta from "../estilo/Tarjeta";
import PublicoLayout from "../components/PublicoLayout";
import { getCategorias } from "../services/api";

export default function H1Invitacion() {
  const navigate = useNavigate();
  // Especialidades = categorías activas del catálogo
  const [categorias, setCategorias] = useState([]);
  // El backend no tiene endpoint de invitaciones: se avisa en lugar de activar
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    getCategorias()
      .then((c) => setCategorias(c.filter((x) => x.activa)))
      .catch(() => setCategorias([]));
  }, []);
  return (
    <PublicoLayout pagina="">
      <div className="mx-auto w-full max-w-[950px]">
        <Tarjeta>
          <Etiqueta tono="accent">INVITACIÓN</Etiqueta>
          <div>
            <h1 className="text-xl font-semibold">Activa tu cuenta de técnico</h1>
            <p className="text-[13px] text-muted">
              El área de Infraestructura y Servicios te invitó a la Mesa de Ayuda.
              Revisa tus datos, define tu contraseña y elige tu especialidad.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Campo
              titulo="NOMBRES Y APELLIDOS"
              valor=""
              ayuda="Dato de la invitación, no editable."
              soloLectura
            />
            <Campo
              titulo="CORREO INSTITUCIONAL"
              valor=""
              soloLectura
              ayuda=""
            />
            <Campo titulo="ROL ASIGNADO" valor="Técnico" soloLectura />
            <Campo titulo="TELÉFONO DE CONTACTO" valor="" ayuda="" />
            <Campo titulo="CONTRASEÑA" tipo="password" valor="" />
            <Campo
              titulo="CONFIRMAR CONTRASEÑA"
              tipo="password"
              valor=""
            />
          </div>
          <p className="text-xs text-muted">
            ESPECIALIDAD · ELIGE HASTA TRES CATEGORÍAS
          </p>
          {/* Chips: el checkbox queda oculto y has-checked pinta el chip marcado */}
          <div className="flex flex-wrap gap-2">
            {categorias.map((c) => (
              <label key={c.id} className="cursor-pointer rounded-sm border border-border px-3 py-1 text-[13px] text-muted has-checked:border-primary has-checked:bg-primary-soft has-checked:font-medium has-checked:text-primary">
                <input type="checkbox" className="sr-only" />
                {c.nombre}
              </label>
            ))}
          </div>
          {aviso && <Aviso tono="warning">{aviso}</Aviso>}
          <div data-acciones className="flex flex-wrap items-center gap-3">
            <Boton onClick={() => setAviso("Función no disponible en esta versión. Contacta a soporte: soporte.campus@ulima.edu.pe")} variante="primario">Activar mi cuenta</Boton>
            <Boton onClick={() => navigate("/")} variante="terciario">Rechazar invitación</Boton>
          </div>
        </Tarjeta>
      </div>
    </PublicoLayout>
  );
}
