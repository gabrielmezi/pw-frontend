import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Boton from "../estilo/Boton";
import Campo from "../estilo/Campo";
import Selector from "../estilo/Selector";
import Aviso from "../estilo/Aviso";
import Tarjeta from "../estilo/Tarjeta";
import PublicoLayout from "../components/PublicoLayout";
import { crearUsuario } from "../services/api";
import {
  UNIDADES, VINCULOS, esCorreoInstitucional, leerCampo, validarPassword, validarTelefono,
} from "../services/utilidades";

// Ayudas por defecto de los campos (se reemplazan por el error cuando hay uno)
const AYUDA_TELEFONO = "Para coordinar el acceso al ambiente.";
const AYUDA_PASSWORD = "Mínimo 8 caracteres, con una mayúscula y un número.";

// Lee los campos no controlados de estilo/ (Campo, Selector) desde el DOM
function leerFormulario(contenedor) {
  return {
    nombres: leerCampo(contenedor, "NOMBRES"),
    apellidos: leerCampo(contenedor, "APELLIDOS"),
    telefono: leerCampo(contenedor, "TELÉFONO"),
    password: leerCampo(contenedor, "CONTRASEÑA"),
    unidad: leerCampo(contenedor, "UNIDAD O CARRERA"),
    vinculo: leerCampo(contenedor, "VÍNCULO CON LA UNIVERSIDAD"),
  };
}

// Devuelve { campo: mensaje } solo para los campos inválidos
function validar(valores, email, confirmacion) {
  const errores = {};
  if (!valores.nombres) errores.nombres = "Los nombres son obligatorios.";
  if (!valores.apellidos) errores.apellidos = "Los apellidos son obligatorios.";
  if (!email) errores.email = "El correo es obligatorio.";
  else if (!esCorreoInstitucional(email)) errores.email = "Usa tu correo institucional (@ulima.edu.pe).";
  const telefono = validarTelefono(valores.telefono);
  if (telefono) errores.telefono = telefono;
  const password = validarPassword(valores.password);
  if (password) errores.password = password;
  if (confirmacion !== valores.password) errores.confirmacion = "Las contraseñas no coinciden.";
  return errores;
}

export default function H1Registro() {
  const navigate = useNavigate();
  const formulario = useRef(null);
  const [email, setEmail] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [valores, setValores] = useState(() => leerFormulario(null));
  const [acepta, setAcepta] = useState(false);
  // Los errores se muestran recién después del primer intento de envío
  const [intento, setIntento] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  const correoValido = esCorreoInstitucional(email);
  const errores = intento ? validar(valores, email, confirmacion) : {};
  // La confirmación se marca en cuanto difiere, como en la maqueta
  const noCoinciden = confirmacion !== "" && confirmacion !== valores.password;

  async function crearCuenta() {
    const actuales = leerFormulario(formulario.current);
    setValores(actuales);
    setIntento(true);
    const encontrados = validar(actuales, email, confirmacion);
    if (Object.keys(encontrados).length > 0) {
      setError("Revisa los campos marcados.");
      return;
    }
    if (!acepta) {
      setError("Debes aceptar los términos del servicio.");
      return;
    }
    setEnviando(true);
    setError("");
    try {
      // Campos del modelo Usuario; el registro público siempre crea solicitantes
      await crearUsuario({
        nombre: actuales.nombres,
        apellidos: actuales.apellidos,
        email,
        password: actuales.password,
        telefono: actuales.telefono.replace(/\s/g, ""),
        unidad: actuales.unidad,
        vinculo: actuales.vinculo,
        rol: "SOLICITANTE",
      });
      navigate("/h1/iniciar-sesion", {
        state: { mensaje: "Tu cuenta quedó creada. Ya puedes iniciar sesión.", email },
      });
    } catch (e) {
      setError(e.message);
      setEnviando(false);
    }
  }

  return (
    <PublicoLayout pagina="">
      <div className="mx-auto grid w-full max-w-[1200px] items-start gap-6 lg:grid-cols-[minmax(0,2.6fr)_minmax(260px,1fr)]">
        <Tarjeta titulo="Crear mi cuenta">
          <p className="text-[13px] text-muted">
            Solo para miembros de la comunidad con correo institucional.
          </p>
          {/* onChange del contenedor: mantiene al día los valores para validar en línea */}
          <div
            ref={formulario}
            className="grid gap-5 sm:grid-cols-2"
            onChange={() => setValores(leerFormulario(formulario.current))}
          >
            <Campo titulo="NOMBRES" valor="" placeholder="Camila Alejandra" error={Boolean(errores.nombres)} ayuda={errores.nombres ?? ""} />
            <Campo titulo="APELLIDOS" valor="" placeholder="Quispe Ramos" error={Boolean(errores.apellidos)} ayuda={errores.apellidos ?? ""} />
            {/* Correo validado: borde y mensaje en verde (o en rojo si es inválido) */}
            <label className="flex min-w-0 flex-col gap-2 text-[12px] text-muted">
              <span>CORREO INSTITUCIONAL</span>
              <span className={`flex min-h-10 items-center rounded-sm border ${correoValido ? "border-success" : errores.email ? "border-danger" : "border-border"} bg-white pr-3`}>
                <input
                  className="min-w-0 flex-1 rounded-sm px-3 py-2 text-[15px] text-ink"
                  value={email}
                  placeholder="nombre@aloe.ulima.edu.pe"
                  onChange={(e) => setEmail(e.target.value.trim())}
                />
                {correoValido && <span className="text-success">✓</span>}
              </span>
              {correoValido && <span className="text-[13px] text-success">Correo válido.</span>}
              {errores.email && <span className="text-[13px] text-danger">{errores.email}</span>}
            </label>
            <Campo
              titulo="TELÉFONO"
              valor=""
              placeholder="987 654 321"
              error={Boolean(errores.telefono)}
              ayuda={errores.telefono ?? AYUDA_TELEFONO}
            />
            <Campo
              titulo="CONTRASEÑA"
              tipo="password"
              valor=""
              error={Boolean(errores.password)}
              ayuda={errores.password ?? AYUDA_PASSWORD}
            />
            {/* Confirmación con error: borde y mensaje en rojo junto al campo */}
            <label className="flex min-w-0 flex-col gap-2 text-[12px] text-muted">
              <span>CONFIRMAR CONTRASEÑA</span>
              <input
                className={`min-h-10 w-full rounded-sm border ${noCoinciden || errores.confirmacion ? "border-danger" : "border-border"} bg-white px-3 py-2 text-[15px] text-ink`}
                type="password"
                value={confirmacion}
                onChange={(e) => setConfirmacion(e.target.value)}
              />
              {(noCoinciden || errores.confirmacion) && <span className="text-[13px] text-danger">Las contraseñas no coinciden.</span>}
            </label>
            <Selector titulo="UNIDAD O CARRERA" flechaInterior>
              {UNIDADES.map((u) => (
                <option key={u}>{u}</option>
              ))}
            </Selector>
            <Selector titulo="VÍNCULO CON LA UNIVERSIDAD" flechaInterior>
              {VINCULOS.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </Selector>
          </div>
          <label className="flex items-center gap-2 text-[13px]">
            <input type="checkbox" checked={acepta} onChange={(e) => setAcepta(e.target.checked)} className="h-4 w-4 accent-primary" />
            Acepto los términos del servicio y la política de privacidad.
          </label>
          {error && <Aviso tono="danger">{error}</Aviso>}
          <div data-acciones className="flex flex-wrap items-center gap-3">
            <Boton onClick={crearCuenta} disabled={enviando} variante="primario">{enviando ? "Creando…" : "Crear cuenta"}</Boton>
            <Boton onClick={() => navigate("/h1/iniciar-sesion")} variante="secundario">Cancelar</Boton>
          </div>
        </Tarjeta>
        <aside>
          <Tarjeta titulo="Antes de registrarte">
            <p className="text-[13px] text-muted">
              Si eres técnico o supervisor no uses este formulario: el área de
              Infraestructura te envía una invitación con tus datos precargados.
            </p>
            <p className="border-t border-border pt-4 text-[13px] text-muted">
              Tu cuenta queda activa al instante; el correo de bienvenida llega
              en pocos minutos.
            </p>
          </Tarjeta>
        </aside>
      </div>
    </PublicoLayout>
  );
}
