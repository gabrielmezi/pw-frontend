import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Boton from "../estilo/Boton";
import Campo from "../estilo/Campo";
import Selector from "../estilo/Selector";
import Aviso from "../estilo/Aviso";
import Tarjeta from "../estilo/Tarjeta";
import TituloPagina from "../estilo/TituloPagina";
import UsuarioLayout from "../components/UsuarioLayout";
import TecnicoLayout from "../components/TecnicoLayout";
import SupervisorLayout from "../components/SupervisorLayout";
import { useAuth } from "../context/AuthContext";
import { actualizarUsuario, getAmbientes, getTickets, getUsuario } from "../services/api";
import { UNIDADES, esActivo, iniciales, leerCampo, nombreCompleto, validarTelefono } from "../services/utilidades";

// Se usa el layout que corresponde al rol (los tres son de la maqueta)
const LAYOUT_POR_ROL = {
  SOLICITANTE: UsuarioLayout,
  TECNICO: TecnicoLayout,
  ADMIN: SupervisorLayout,
};

const ROL_VISIBLE = {
  SOLICITANTE: "Usuario",
  TECNICO: "Técnico",
  ADMIN: "Supervisor",
};

export default function H1MiCuenta() {
  const navigate = useNavigate();
  const { usuario: sesion, iniciarSesion, cerrarSesion } = useAuth();
  // La sesión guardada apunta a un usuario que ya no existe (p. ej. tras re-sembrar la BD)
  const [sesionVencida, setSesionVencida] = useState(false);
  const [usuario, setUsuario] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [ambientes, setAmbientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  // Resultado de "Guardar cambios": { tono, texto }
  const [avisoDatos, setAvisoDatos] = useState(null);
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);
  // "Actualizar contraseña" aún no tiene endpoint
  const [avisoClave, setAvisoClave] = useState("");
  // Al cambiar, los campos (no controlados) vuelven a montarse con los datos del API
  const [versionForm, setVersionForm] = useState(0);
  // Contenedor de los campos (no controlados) de "Datos personales"
  const formulario = useRef(null);

  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        // Tickets del usuario según su rol: reportados, asignados o todos (supervisor)
        const filtro =
          sesion.rol === "SOLICITANTE" ? { idSolicitante: sesion.id }
          : sesion.rol === "TECNICO" ? { idTecnico: sesion.id }
          : {};
        const [u, t, a] = await Promise.all([getUsuario(sesion.id), getTickets(filtro), getAmbientes()]);
        if (!activo) return;
        setUsuario(u);
        setTickets(t);
        setAmbientes(a);
      } catch (e) {
        if (!activo) return;
        setError(e.message);
        if (e.status === 404) setSesionVencida(true);
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => { activo = false; };
  }, [sesion.id, sesion.rol]);

  const Layout = LAYOUT_POR_ROL[sesion.rol] ?? UsuarioLayout;
  const pagina = sesion.rol === "ADMIN" ? "" : "cuenta";

  if (cargando || error) {
    return (
      <Layout pagina={pagina}>
        <TituloPagina titulo="Mi cuenta" descripcion="Tus datos se usan para contactarte durante la atención de un ticket."></TituloPagina>
        {cargando ? <p className="text-[13px] text-muted">Cargando…</p> : <Aviso tono="danger">{error}</Aviso>}
        {sesionVencida && (
          <div data-acciones className="mt-4 flex flex-wrap items-center gap-3">
            <p className="text-[13px] text-muted">Tu sesión ya no corresponde a una cuenta existente. Vuelve a iniciar sesión.</p>
            <Boton variante="primario" onClick={() => { cerrarSesion(); navigate("/h1/iniciar-sesion"); }}>Cerrar sesión</Boton>
          </div>
        )}
      </Layout>
    );
  }

  // Nombres y apellidos vienen separados del API. Las cuentas antiguas (sin
  // apellidos) tenían todo en "nombre": se separa por la primera palabra.
  const separado = usuario.apellidos == null;
  const nombres = separado ? usuario.nombre.split(" ")[0] : usuario.nombre;
  const apellidos = separado ? usuario.nombre.split(" ").slice(1).join(" ") : usuario.apellidos;
  const abiertos = tickets.filter(esActivo).length;
  // Si la unidad guardada no está en la lista, se agrega para poder mostrarla
  const unidades = usuario.unidad && !UNIDADES.includes(usuario.unidad) ? [usuario.unidad, ...UNIDADES] : UNIDADES;

  // Descartar: se restauran los datos que vinieron del API
  function descartar() {
    setVersionForm((v) => v + 1);
    setAvisoDatos(null);
    setErrores({});
  }

  // PUT /usuarios/:id con los datos del formulario
  async function guardar() {
    const form = formulario.current;
    const datos = {
      nombre: leerCampo(form, "NOMBRES"),
      apellidos: leerCampo(form, "APELLIDOS"),
      telefono: leerCampo(form, "TELÉFONO").replace(/\s/g, ""),
      unidad: leerCampo(form, "UNIDAD O CARRERA"),
      ambienteHabitual: leerCampo(form, "AMBIENTE HABITUAL"),
    };
    // Validación: solo se marcan los campos inválidos
    const encontrados = {};
    if (!datos.nombre) encontrados.nombres = "Los nombres son obligatorios.";
    if (!datos.apellidos) encontrados.apellidos = "Los apellidos son obligatorios.";
    const errorTelefono = validarTelefono(datos.telefono);
    if (errorTelefono) encontrados.telefono = errorTelefono;
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) {
      setAvisoDatos({ tono: "danger", texto: "Revisa los campos marcados." });
      return;
    }
    setGuardando(true);
    setAvisoDatos(null);
    try {
      // Siempre con el id de la sesión (AuthContext)
      const data = await actualizarUsuario(sesion.id, datos);
      setUsuario(data.usuario);
      // La cabecera muestra el nombre de la sesión: se actualiza también
      iniciarSesion({ ...sesion, ...data.usuario });
      setAvisoDatos({ tono: "success", texto: "Cambios guardados" });
    } catch (err) {
      setAvisoDatos({ tono: "danger", texto: err.message });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Layout pagina={pagina}>
      <TituloPagina
        titulo="Mi cuenta"
        descripcion="Tus datos se usan para contactarte durante la atención de un ticket."
      ></TituloPagina>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2.6fr)_minmax(260px,1fr)]">
        <Tarjeta titulo="Datos personales">
          <div key={versionForm} ref={formulario} className="grid gap-5 sm:grid-cols-2">
            <Campo titulo="NOMBRES" valor={nombres} error={Boolean(errores.nombres)} ayuda={errores.nombres ?? ""} />
            <Campo titulo="APELLIDOS" valor={apellidos} error={Boolean(errores.apellidos)} ayuda={errores.apellidos ?? ""} />
            <Campo
              titulo="CORREO INSTITUCIONAL"
              valor={usuario.email}
              ayuda="No editable."
              soloLectura
            />
            <Campo titulo="TELÉFONO" valor={usuario.telefono ?? ""} error={Boolean(errores.telefono)} ayuda={errores.telefono ?? ""} />
            <Selector titulo="UNIDAD O CARRERA" valor={usuario.unidad ?? UNIDADES[0]} flechaInterior>
              {unidades.map((u) => (
                <option key={u}>{u}</option>
              ))}
            </Selector>
            {/* ambienteHabitual es texto en el schema: se guarda el nombre del ambiente */}
            <Selector titulo="AMBIENTE HABITUAL" valor={usuario.ambienteHabitual ?? ""} flechaInterior>
              <option value="">—</option>
              {ambientes.map((a) => (
                <option key={a.id} value={a.nombre}>{a.nombre}</option>
              ))}
            </Selector>
          </div>
          {avisoDatos && <Aviso tono={avisoDatos.tono}>{avisoDatos.texto}</Aviso>}
          <div data-acciones className="flex flex-wrap items-center gap-3">
            <Boton variante="primario" disabled={guardando} onClick={guardar}>{guardando ? "Guardando…" : "Guardar cambios"}</Boton>
            <Boton variante="terciario" onClick={descartar}>Descartar</Boton>
          </div>
          <div className="space-y-4 border-t border-border pt-6">
            <h2 className="text-xl font-semibold">Cambiar contraseña</h2>
            <div className="grid gap-5 sm:grid-cols-3">
              <Campo titulo="ACTUAL" tipo="password" valor="" />
              <Campo titulo="NUEVA" tipo="password" valor="" />
              <Campo titulo="CONFIRMAR" tipo="password" valor="" />
            </div>
            {avisoClave && <Aviso tono="warning">{avisoClave}</Aviso>}
            <Boton variante="primario" onClick={() => setAvisoClave("Función no disponible en esta versión. Contacta a soporte.")}>Actualizar contraseña</Boton>
          </div>
        </Tarjeta>
        <aside className="space-y-6">
          <Tarjeta>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-sm bg-primary text-sm font-semibold text-white">{iniciales(nombreCompleto(usuario))}</span>
              <div>
                <p className="font-semibold">{nombreCompleto(usuario)}</p>
                <p className="text-[13px] text-muted">{ROL_VISIBLE[usuario.rol]} · {usuario.activo ? "cuenta activa" : "cuenta inactiva"}</p>
              </div>
            </div>
            <dl className="divide-y divide-border text-[13px]">
              <div className="flex justify-between py-2">
                <dt className="text-muted">{usuario.rol === "TECNICO" ? "Tickets asignados" : "Tickets reportados"}</dt>
                <dd className="font-semibold">{tickets.length}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-muted">Abiertos ahora</dt>
                <dd className="font-semibold">{abiertos}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-muted">Rol</dt>
                <dd className="font-semibold">{ROL_VISIBLE[usuario.rol]}</dd>
              </div>
            </dl>
          </Tarjeta>
        </aside>
      </div>
    </Layout>
  );
}
