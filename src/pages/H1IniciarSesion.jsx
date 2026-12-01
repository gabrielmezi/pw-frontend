import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Boton from "../estilo/Boton";
import Campo from "../estilo/Campo";
import Aviso from "../estilo/Aviso";
import Tarjeta from "../estilo/Tarjeta";
import PublicoLayout from "../components/PublicoLayout";
import { useAuth } from "../context/AuthContext";
import { getTickets, getUsuario, login } from "../services/api";
import NotaInformativa from "../estilo/NotaInformativa";
import { esActivo, formatearHora, leerCampo, rutaInicio } from "../services/utilidades";

// Tiempo que se ve el mensaje de bienvenida antes de redirigir
const ESPERA_BIENVENIDA_MS = 1200;

export default function H1IniciarSesion() {
  const navigate = useNavigate();
  // H1Registro llega aquí con { mensaje, email } en el state de la navegación
  const { state } = useLocation();
  const { iniciarSesion } = useAuth();
  const formulario = useRef(null);
  const [password, setPassword] = useState("");
  const [mostrar, setMostrar] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  // true cuando el API rechazó las credenciales (401): marca el campo en rojo
  const [credencialesInvalidas, setCredencialesInvalidas] = useState(false);
  // Mensaje verde de bienvenida (credenciales correctas, antes de redirigir)
  const [bienvenida, setBienvenida] = useState("");
  // Fecha hasta la que la cuenta queda bloqueada (423 de POST /login)
  const [bloqueadoHasta, setBloqueadoHasta] = useState(null);

  async function ingresar() {
    const email = leerCampo(formulario.current, "CORREO INSTITUCIONAL");
    if (!email || !password) {
      setError("Ingresa tu correo y tu contraseña.");
      return;
    }
    setEnviando(true);
    setError("");
    setCredencialesInvalidas(false);
    setBloqueadoHasta(null);
    try {
      const data = await login(email, password);
      // POST /login devuelve { id, nombre, email, rol }: se completa con GET /usuarios/:id
      // para tener también los apellidos. Si falla, se inicia sesión con lo del login.
      let completo = data.usuario;
      try {
        completo = { ...data.usuario, ...(await getUsuario(data.usuario.id)) };
      } catch {
        // sin apellidos: el nombre del login basta para la cabecera
      }
      // Bienvenida con los tickets abiertos según el rol (si falla el conteo, solo el saludo)
      const filtro =
        data.usuario.rol === "SOLICITANTE" ? { idSolicitante: data.usuario.id }
        : data.usuario.rol === "TECNICO" ? { idTecnico: data.usuario.id }
        : {};
      let detalle = "";
      try {
        const abiertos = (await getTickets(filtro)).filter(esActivo).length;
        detalle = ` Tienes ${abiertos} ${abiertos === 1 ? "ticket abierto" : "tickets abiertos"}.`;
      } catch {
        // sin conteo
      }
      setBienvenida(`Te damos la bienvenida, ${completo.nombre}.${detalle}`);
      await new Promise((r) => setTimeout(r, ESPERA_BIENVENIDA_MS));
      // El id y el rol se toman siempre de POST /login (la fuente de la sesión)
      iniciarSesion({ ...completo, id: data.usuario.id, rol: data.usuario.rol });
      // Redirección a la vista principal según el rol
      navigate(rutaInicio(data.usuario));
    } catch (e) {
      // 423 = cuenta bloqueada · 401 = credenciales inválidas (con intentos restantes si el correo existe)
      if (e.status === 423) {
        setBloqueadoHasta(e.data?.bloqueadoHasta ?? null);
      } else if (e.status === 401) {
        setCredencialesInvalidas(true);
        const restantes = e.data?.intentosRestantes;
        setError(
          typeof restantes === "number"
            ? `Correo o contraseña incorrectos. Te ${restantes === 1 ? "queda 1 intento" : `quedan ${restantes} intentos`} antes del bloqueo temporal.`
            : "Correo o contraseña incorrectos."
        );
      } else {
        setError(e.message === "Failed to fetch" ? "No pudimos conectar con el servidor. Revisa tu conexión e inténtalo otra vez." : e.message);
      }
      setEnviando(false);
    }
  }

  return (
    <PublicoLayout pagina="">
      <div ref={formulario} className="mx-auto grid w-full max-w-[1000px] items-center gap-12 lg:grid-cols-[1.2fr_1fr]">
        <Tarjeta titulo="Iniciar sesión">
          <p className="text-[13px] text-muted">Ingresa con tu correo institucional.</p>
          {bienvenida ? <Aviso tono="success">{bienvenida}</Aviso> : state?.mensaje && <Aviso tono="success">{state.mensaje}</Aviso>}
          {error && <Aviso tono="danger">{error}</Aviso>}
          {/* Cuenta bloqueada (mensaje del mockup 1.2) con sus dos salidas */}
          {bloqueadoHasta && (
            <div className="space-y-3">
              <Aviso tono="warning">
                Cuenta bloqueada por 15 minutos tras cinco intentos fallidos. Podrás ingresar a las{" "}
                {formatearHora(bloqueadoHasta)} o restablecer tu contraseña ahora.
              </Aviso>
              <div data-acciones className="flex flex-wrap items-center gap-3">
                <Boton variante="primario" onClick={() => navigate("/h1/recuperar-contrasena")}>Restablecer contraseña</Boton>
                <a href="mailto:soporte.campus@ulima.edu.pe" className="text-[13px] font-medium text-primary hover:underline">Escribir a soporte</a>
              </div>
            </div>
          )}
          {/* Mientras se valida la sesión, campos y enlaces quedan deshabilitados */}
          <fieldset disabled={enviando} className="space-y-4 disabled:opacity-70">
          <Campo
            titulo="CORREO INSTITUCIONAL"
            valor={state?.email ?? ""}
            placeholder="usuario@ulima.edu.pe"
            ayuda=""
          />
          {/* Contraseña con el botón Mostrar dentro del mismo borde */}
          <label className="flex min-w-0 flex-col gap-2 text-[12px] text-muted">
            <span>CONTRASEÑA</span>
            <span className={`flex min-h-10 items-center rounded-sm border ${credencialesInvalidas ? "border-danger" : "border-border"} bg-white pr-2`}>
              <input
                className="min-w-0 flex-1 rounded-sm px-3 py-2 text-[15px] text-ink"
                type={mostrar ? "text" : "password"}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setCredencialesInvalidas(false); }}
                onKeyDown={(e) => e.key === "Enter" && ingresar()}
              />
              <Boton variante="terciario" onClick={() => setMostrar(!mostrar)}>{mostrar ? "Ocultar" : "Mostrar"}</Boton>
            </span>
            {credencialesInvalidas && <span className="text-[13px] text-danger">Verifica tus datos e inténtalo otra vez.</span>}
          </label>
          <div data-acciones className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-[13px]">
              <input
                type="checkbox"
                defaultChecked
                className="h-4 w-4 accent-primary"
              />
              Recordarme en este equipo
            </label>
            <Boton onClick={() => navigate("/h1/recuperar-contrasena")} variante="terciario">¿Olvidaste tu contraseña?</Boton>
          </div>
          </fieldset>
          <div className="grid">
            <Boton onClick={ingresar} disabled={enviando} variante="primario">{enviando ? "Ingresando…" : "Ingresar"}</Boton>
          </div>
          <p className="text-center text-[13px] text-muted">
            ¿No tienes cuenta? <Boton onClick={() => navigate("/h1/registro")} variante="terciario">Regístrate</Boton>
          </p>
          {/* Cuentas de prueba del seed (una por rol) */}
          <div className="space-y-1 border-t border-border pt-3 text-center font-mono text-[11px] text-muted">
            <p>admin@ulima.edu.pe / Admin123</p>
            <p>carlos@ulima.edu.pe / Tecnico123</p>
            <p>juan@ulima.edu.pe / User1234</p>
          </div>
        </Tarjeta>
        <aside className="space-y-4">
          <h3 className="text-base font-semibold">Acceso por rol</h3>
          <p className="text-[13px] text-muted">
            Usuarios de la comunidad ingresan con su correo. Técnicos y
            supervisores reciben una invitación del área de Infraestructura y
            definen su contraseña al aceptarla.
          </p>
          <NotaInformativa titulo="">
            <p>Tras cinco intentos fallidos la cuenta se bloquea por 15 minutos.</p>
          </NotaInformativa>
          {/* Alta de técnicos (simula la invitación: crea la cuenta con rol TECNICO) */}
          <Boton variante="secundario" onClick={() => navigate("/h1/invitacion")}>Registro de técnico</Boton>
        </aside>
      </div>
    </PublicoLayout>
  );
}
