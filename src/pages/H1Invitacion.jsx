import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Boton from "../estilo/Boton";
import Aviso from "../estilo/Aviso";
import Campo from "../estilo/Campo";
import Etiqueta from "../estilo/Etiqueta";
import Tarjeta from "../estilo/Tarjeta";
import PublicoLayout from "../components/PublicoLayout";
import { crearUsuario, getCategorias } from "../services/api";
import { esCorreoInstitucional, leerCampo, validarPassword, validarTelefono } from "../services/utilidades";

const MAX_ESPECIALIDADES = 3;

// Registro de técnico (simula la invitación del mockup 1.4).
// No hay endpoint de invitaciones: se crea la cuenta con POST /usuarios y rol TECNICO.
export default function H1Invitacion() {
  const navigate = useNavigate();
  const formulario = useRef(null);
  // Especialidades = categorías activas del catálogo
  const [categorias, setCategorias] = useState([]);
  const [elegidas, setElegidas] = useState([]);
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getCategorias()
      .then((c) => setCategorias(c.filter((x) => x.activa)))
      .catch(() => setCategorias([]));
  }, []);

  function alternar(id) {
    setElegidas((actual) =>
      actual.includes(id) ? actual.filter((x) => x !== id) : actual.length < MAX_ESPECIALIDADES ? [...actual, id] : actual
    );
  }

  async function activar() {
    const f = formulario.current;
    const datos = {
      nombre: leerCampo(f, "NOMBRES"),
      apellidos: leerCampo(f, "APELLIDOS"),
      email: leerCampo(f, "CORREO INSTITUCIONAL"),
      telefono: leerCampo(f, "TELÉFONO DE CONTACTO").replace(/\s/g, ""),
      password: leerCampo(f, "CONTRASEÑA"),
    };
    const confirmacion = leerCampo(f, "CONFIRMAR CONTRASEÑA");
    const encontrados = {};
    if (!datos.nombre) encontrados.nombre = "Los nombres son obligatorios.";
    if (!datos.apellidos) encontrados.apellidos = "Los apellidos son obligatorios.";
    if (!esCorreoInstitucional(datos.email)) encontrados.email = "Usa tu correo institucional (@ulima.edu.pe).";
    const errorTelefono = validarTelefono(datos.telefono);
    if (errorTelefono) encontrados.telefono = errorTelefono;
    const errorPassword = validarPassword(datos.password);
    if (errorPassword) encontrados.password = errorPassword;
    if (confirmacion !== datos.password) encontrados.confirmacion = "Las contraseñas no coinciden.";
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) {
      setError("Revisa los campos marcados.");
      return;
    }
    setEnviando(true);
    setError("");
    try {
      await crearUsuario({ ...datos, rol: "TECNICO" });
      // Las especialidades no se guardan: no hay endpoint para UsuarioCategoria
      const nombres = categorias.filter((c) => elegidas.includes(c.id)).map((c) => c.nombre);
      const especialidades = nombres.length
        ? ` Pide al supervisor que te habilite en ${nombres.join(", ")} (Técnicos por categoría).`
        : "";
      navigate("/h1/iniciar-sesion", {
        state: { mensaje: `Tu cuenta de técnico quedó activa. Ya puedes iniciar sesión.${especialidades}`, email: datos.email },
      });
    } catch (e) {
      setError(e.message);
      setEnviando(false);
    }
  }

  return (
    <PublicoLayout pagina="">
      <div className="mx-auto w-full max-w-[950px]">
        <Tarjeta>
          <Etiqueta tono="accent">REGISTRO DE TÉCNICO</Etiqueta>
          <div>
            <h1 className="text-xl font-semibold">Activa tu cuenta de técnico</h1>
            <p className="text-[13px] text-muted">
              El área de Infraestructura y Servicios te invitó a la Mesa de Ayuda.
              Completa tus datos, define tu contraseña y elige tu especialidad.
            </p>
          </div>
          <div ref={formulario} className="grid gap-5 sm:grid-cols-2">
            <Campo titulo="NOMBRES" valor="" placeholder="Julio César" error={Boolean(errores.nombre)} ayuda={errores.nombre ?? ""} />
            <Campo titulo="APELLIDOS" valor="" placeholder="Paredes Soto" error={Boolean(errores.apellidos)} ayuda={errores.apellidos ?? ""} />
            <Campo titulo="CORREO INSTITUCIONAL" valor="" placeholder="jparedes@ulima.edu.pe" error={Boolean(errores.email)} ayuda={errores.email ?? ""} />
            <Campo titulo="ROL ASIGNADO" valor="Técnico" soloLectura ayuda="Dato de la invitación, no editable." />
            <Campo titulo="TELÉFONO DE CONTACTO" valor="" placeholder="951 220 874" error={Boolean(errores.telefono)} ayuda={errores.telefono ?? ""} />
            <div className="hidden sm:block" />
            <Campo titulo="CONTRASEÑA" tipo="password" valor="" error={Boolean(errores.password)} ayuda={errores.password ?? "Mínimo 8 caracteres, con una mayúscula y un número."} />
            <Campo titulo="CONFIRMAR CONTRASEÑA" tipo="password" valor="" error={Boolean(errores.confirmacion)} ayuda={errores.confirmacion ?? ""} />
          </div>
          <p className="text-xs text-muted">
            ESPECIALIDAD · ELIGE HASTA TRES CATEGORÍAS
          </p>
          <div className="flex flex-wrap gap-2">
            {categorias.map((c) => {
              const marcada = elegidas.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={marcada}
                  onClick={() => alternar(c.id)}
                  className={`rounded-sm border px-3 py-1 text-[13px] ${marcada ? "border-primary bg-primary-soft font-medium text-primary" : "border-border text-muted hover:bg-gray-100"}`}
                >
                  {c.nombre}{marcada ? " ✓" : ""}
                </button>
              );
            })}
          </div>
          <p className="text-[13px] text-muted">
            El supervisor confirma tus especialidades en «Técnicos por categoría».
          </p>
          {error && <Aviso tono="danger">{error}</Aviso>}
          <div data-acciones className="flex flex-wrap items-center gap-3">
            <Boton onClick={activar} disabled={enviando} variante="primario">{enviando ? "Activando…" : "Activar mi cuenta"}</Boton>
            <Boton onClick={() => navigate("/")} variante="terciario">Rechazar invitación</Boton>
          </div>
        </Tarjeta>
      </div>
    </PublicoLayout>
  );
}
