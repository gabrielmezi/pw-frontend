import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Boton from "../estilo/Boton";
import Campo from "../estilo/Campo";
import BuscadorAmbiente from "../estilo/BuscadorAmbiente";
import Selector from "../estilo/Selector";
import PrioridadSugerida from "../estilo/PrioridadSugerida";
import AreaTexto from "../estilo/AreaTexto";
import Aviso from "../estilo/Aviso";
import NotaInformativa from "../estilo/NotaInformativa";
import Tarjeta from "../estilo/Tarjeta";
import TituloPagina from "../estilo/TituloPagina";
import UsuarioLayout from "../components/UsuarioLayout";
import { useAuth } from "../context/AuthContext";
import { crearTicket, getAmbientes, getCategorias, getTickets } from "../services/api";
import { PRIORIDADES, antiguedad, codigoTicket, describirAmbiente, esActivo, horasEsperadas, leerCampo, tituloDelCampo } from "../services/utilidades";

const MAX_DESCRIPCION = 600;

export default function H3NuevoTicket() {
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const formulario = useRef(null);
  const [categorias, setCategorias] = useState([]);
  const [ambientes, setAmbientes] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [idCategoria, setIdCategoria] = useState("");
  const [textoAmbiente, setTextoAmbiente] = useState("");
  const [largoDescripcion, setLargoDescripcion] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  // Error al cargar el catálogo (categorías / ambientes): se muestra junto a los combos
  const [errorCatalogo, setErrorCatalogo] = useState("");

  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        const [c, a, t] = await Promise.all([getCategorias(), getAmbientes(), getTickets()]);
        if (!activo) return;
        // Solo las categorías activas admiten tickets nuevos
        setCategorias(c.filter((x) => x.activa));
        setAmbientes(a.filter((x) => x.activo));
        setTickets(t);
      } catch (e) {
        if (activo) setErrorCatalogo(`No se pudo cargar el catálogo: ${e.message}`);
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => { activo = false; };
  }, []);

  // Los campos de estilo/ no reciben onChange: se escucha en el contenedor
  function alCambiar(e) {
    const titulo = tituloDelCampo(e.target);
    if (titulo === "CATEGORÍA") setIdCategoria(e.target.value);
    if (titulo === "DESCRIPCIÓN") setLargoDescripcion(e.target.value.length);
  }

  const categoria = categorias.find((c) => String(c.id) === idCategoria);
  const busqueda = textoAmbiente.trim().toLowerCase();
  const ambiente = busqueda
    ? ambientes.find((a) => a.nombre.toLowerCase() === busqueda) ??
      ambientes.find((a) => a.nombre.toLowerCase().includes(busqueda))
    : null;
  const ayudaAmbiente = cargando
    ? "Cargando ambientes…"
    : errorCatalogo
      ? "No se pudieron cargar los ambientes."
      : ambiente
        ? describirAmbiente(ambiente) || ambiente.nombre
        : ambientes.length
          ? "Escribe el código o la ubicación y elige de la lista (opcional)."
          : "No hay ambientes registrados.";
  // Aviso de posible duplicado: mismo ambiente y categoría con un ticket en curso
  const duplicado =
    ambiente && categoria
      ? tickets.find((t) => t.idAmbiente === ambiente.id && t.idCategoria === categoria.id && esActivo(t))
      : null;

  async function registrar() {
    const titulo = leerCampo(formulario.current, "ASUNTO");
    const descripcion = leerCampo(formulario.current, "DESCRIPCIÓN");
    if (!categoria || !titulo || !descripcion) {
      setError("Selecciona la categoría y completa el asunto y la descripción.");
      return;
    }
    if (textoAmbiente.trim() && !ambiente) {
      setError("No encontramos ese ambiente. Elígelo de la lista.");
      return;
    }
    setEnviando(true);
    setError("");
    try {
      // Sin prioridad en el body: el API usa la de la categoría (el supervisor puede ajustarla)
      const data = await crearTicket({
        titulo,
        descripcion,
        idSolicitante: usuario.id,
        idCategoria: categoria.id,
        idAmbiente: ambiente ? ambiente.id : null,
      });
      // POST /tickets responde { msg, ticket }: la confirmación muestra el ticket creado
      navigate(`/h3/confirmacion?id=${data.ticket.id}`);
    } catch (e) {
      setError(e.message);
      setEnviando(false);
    }
  }

  return (
    <UsuarioLayout pagina="nuevo-ticket">
      <TituloPagina
        titulo="Registrar un ticket"
        descripcion="Indica qué falla y dónde. La prioridad se sugiere según la categoría y el supervisor puede ajustarla."
      ></TituloPagina>
      {duplicado && (
        <Aviso tono="warning">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="min-w-0 flex-1">
              Ya existe un ticket abierto para {ambiente.nombre} en {categoria.nombre}: {codigoTicket(duplicado)},
              registrado hace {antiguedad(duplicado.fechaCreacion)}. Revísalo antes de crear otro.
            </p>
            <div className="ml-auto shrink-0 hover:bg-amber-100">
              <Boton onClick={() => navigate(`/h3/detalle-ticket?id=${duplicado.id}`)} variante="heredado">Ver ese ticket</Boton>
            </div>
          </div>
        </Aviso>
      )}
      <div className="mt-5">
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2.6fr)_minmax(260px,1fr)]">
          <div ref={formulario} onChange={alCambiar} className="space-y-6">
            <Tarjeta titulo="Datos del ticket">
              {cargando && <p className="text-[13px] text-muted">Cargando catálogo…</p>}
              {errorCatalogo && <Aviso tono="danger">{errorCatalogo}</Aviso>}
              <div className="grid gap-5 sm:grid-cols-2">
                <Selector titulo="CATEGORÍA" flechaInterior>
                  {cargando ? (
                    <option value="">Cargando…</option>
                  ) : errorCatalogo ? (
                    <option value="">No se pudieron cargar las categorías</option>
                  ) : categorias.length === 0 ? (
                    <option value="">No hay categorías activas</option>
                  ) : (
                    <>
                      <option value="">Selecciona...</option>
                      {categorias.map((c) => (
                        <option key={c.id} value={c.id}>{c.nombre}</option>
                      ))}
                    </>
                  )}
                </Selector>
                <Selector titulo="SUBCATEGORÍA" flechaInterior>
                  <option>{categoria ? categoria.descripcion ?? "General" : "—"}</option>
                </Selector>
                <BuscadorAmbiente
                  valor=""
                  ayuda={ayudaAmbiente}
                  opciones={ambientes}
                  onCambiar={setTextoAmbiente}
                  deshabilitado={cargando || Boolean(errorCatalogo)}
                />
                {/* Prioridad por defecto de la categoría elegida (la ajusta el supervisor) */}
                <PrioridadSugerida
                  texto={categoria ? PRIORIDADES[categoria.prioridad]?.texto : ""}
                  tono={categoria ? PRIORIDADES[categoria.prioridad]?.tono : undefined}
                  detalle={categoria ? "Sugerida por la categoría" : "Elige una categoría"}
                />
              </div>
              <Campo
                titulo="ASUNTO"
                valor=""
                placeholder="Proyector no enciende en aula A-201"
                ayuda=""
              />
              <AreaTexto
                titulo="DESCRIPCIÓN"
                valor=""
                placeholder="Describe la falla con el mayor detalle posible."
                ayuda="Indica qué probaste y desde cuándo ocurre."
                contador={`${largoDescripcion} / ${MAX_DESCRIPCION}`}
              />
              {error && <Aviso tono="danger">{error}</Aviso>}
              <div data-acciones className="flex flex-wrap items-center gap-3">
                <Boton onClick={registrar} disabled={enviando || cargando || Boolean(errorCatalogo)} variante="primario">{enviando ? "Registrando…" : "Registrar ticket"}</Boton>
                <Boton onClick={() => navigate("/h3/mis-tickets")} variante="secundario">Cancelar</Boton>
              </div>
            </Tarjeta>
          </div>
          <aside className="space-y-6">
            <Tarjeta titulo="Qué conviene incluir">
              <ul className="list-disc space-y-3 pl-4 text-[13px]">
                <li>El código del ambiente tal como aparece en la puerta.</li>
                <li>Desde cuándo ocurre la falla y si es intermitente.</li>
                <li>Qué ya intentaste (cambiar cable, reiniciar equipo).</li>
                <li>Si hay clase o evento en las próximas horas.</li>
                <li>Un teléfono de contacto si hay que coordinar el acceso.</li>
              </ul>
            </Tarjeta>
            <NotaInformativa titulo="Tiempo esperado para esta categoría">
              <p>
                {categoria
                  ? `Prioridad ${PRIORIDADES[categoria.prioridad]?.texto.toLowerCase() ?? "media"}: atención dentro de ${horasEsperadas(categoria)} horas hábiles desde el registro.`
                  : "Elige una categoría para ver el tiempo de atención esperado."}
              </p>
            </NotaInformativa>
          </aside>
        </div>
      </div>
    </UsuarioLayout>
  );
}
