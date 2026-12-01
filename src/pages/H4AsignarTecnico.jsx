import { useNavigate, useSearchParams } from "react-router-dom";
import { useEffect, useRef, useState } from "react";

import Boton from "../estilo/Boton";
import AreaTexto from "../estilo/AreaTexto";
import Aviso from "../estilo/Aviso";
import Modal from "../estilo/Modal";
import { useAuth } from "../context/AuthContext";
import { actualizarTicket, crearComentario, getCategoria, getTicket, getTickets, getUsuarios } from "../services/api";
import { PREFIJO_NOTA_INTERNA, PRIORIDADES, codigoTicket, esActivo, leerCampo } from "../services/utilidades";

const TITULO_NOTA = "NOTA PARA EL TÉCNICO";

export default function H4AsignarTecnico() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = params.get("id");
  const { usuario } = useAuth();
  const contenedor = useRef(null);
  const [ticket, setTicket] = useState(null);
  const [opciones, setOpciones] = useState([]);
  const [soloHabilitados, setSoloHabilitados] = useState(true);
  const [tecnico, setTecnico] = useState(0);
  const [cargando, setCargando] = useState(Boolean(id));
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(id ? "" : "No se indicó el ticket. Selecciónalo en la cola.");

  useEffect(() => {
    if (!id) return;
    let activo = true;
    async function cargar() {
      try {
        const t = await getTicket(id);
        // Técnicos habilitados en la categoría (GET /categorias/:id) y su carga actual
        const [categoria, todos, usuarios] = await Promise.all([getCategoria(t.idCategoria), getTickets(), getUsuarios()]);
        // Técnicos activos según GET /usuarios (rol TECNICO). GET /categorias/:id no trae
        // el campo "activo", por eso se cruza con esta lista
        const activos = usuarios.filter((u) => u.rol === "TECNICO" && u.activo);
        const idsHabilitados = new Set(categoria.tecnicos.map((tc) => tc.idUsuario));
        let tecnicos = activos.filter((u) => idsHabilitados.has(u.id));
        const habilitados = tecnicos.length > 0;
        // Si nadie está habilitado en la categoría se ofrecen todos los técnicos activos
        if (!habilitados) tecnicos = activos;
        const lista = tecnicos.map((u) => {
          const asignados = todos.filter((x) => x.idTecnico === u.id && esActivo(x));
          const criticos = asignados.filter((x) => x.prioridad === "CRITICA").length;
          return {
            id: u.id,
            nombre: u.nombre,
            carga: `${asignados.length} tickets · ${criticos} ${criticos === 1 ? "crítico" : "críticos"}`,
          };
        });
        if (!activo) return;
        setTicket(t);
        setOpciones(lista);
        setSoloHabilitados(habilitados);
        // Si ya tiene técnico, se preselecciona
        const actual = lista.findIndex((o) => o.id === t.idTecnico);
        setTecnico(actual >= 0 ? actual : 0);
      } catch (e) {
        if (activo) setError(e.message);
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => { activo = false; };
  }, [id]);

  // PUT /tickets/:id con el técnico elegido; el ticket pasa a ASIGNADO
  async function asignar() {
    const elegido = opciones[tecnico];
    if (!elegido) {
      setError("No hay técnicos disponibles para asignar.");
      return;
    }
    setEnviando(true);
    setError("");
    try {
      await actualizarTicket(id, { idTecnico: elegido.id, estado: "ASIGNADO", idUsuario: usuario.id });
      const nota = leerCampo(contenedor.current, TITULO_NOTA);
      if (nota) {
        await crearComentario(id, { idUsuario: usuario.id, texto: `${PREFIJO_NOTA_INTERNA}${nota}` });
      }
      navigate("/h4/cola");
    } catch (e) {
      setError(e.message);
      setEnviando(false);
    }
  }

  const resumen = ticket
    ? `${ticket.categoria.nombre} · ${ticket.ambiente?.nombre ?? "sin ambiente"} · prioridad ${PRIORIDADES[ticket.prioridad].texto.toLowerCase()}`
    : cargando ? "Cargando ticket…" : "";

  return (
    <Modal volverTo="/h4/cola" titulo={`Asignar ${ticket ? codigoTicket(ticket) : "ticket"}`}>
      <p className="text-muted">{resumen}</p>
      <fieldset className="space-y-2">
        <legend className="mb-2 text-xs font-medium text-muted">{soloHabilitados ? "TÉCNICO HABILITADO" : "TÉCNICOS (NINGUNO HABILITADO EN LA CATEGORÍA)"}</legend>
        {cargando && <p className="text-[13px] text-muted">Cargando técnicos…</p>}
        {!cargando && ticket && opciones.length === 0 && (
          <p className="text-[13px] text-muted">No hay técnicos activos registrados.</p>
        )}
        {opciones.map((opcion, indice) => (
          <button
            key={opcion.id}
            type="button"
            aria-pressed={tecnico === indice}
            data-activo={tecnico === indice}
            onClick={() => setTecnico(indice)}
            className="grid w-full grid-cols-2 gap-4 rounded-sm border border-border bg-white px-4 py-3 text-left text-[13px] transition-colors hover:bg-gray-50 data-[activo=true]:border-primary data-[activo=true]:bg-primary-soft data-[activo=true]:text-primary"
          >
            <span className="font-medium">{opcion.nombre}</span>
            <span className="text-muted">{opcion.carga}</span>
          </button>
        ))}
      </fieldset>
      <div ref={contenedor}>
        <AreaTexto
          titulo={TITULO_NOTA}
          valor=""
          placeholder="Indicaciones para el técnico (opcional)."
          ayuda=""
        />
      </div>
      {error && <Aviso tono="danger">{error}</Aviso>}
      <div data-acciones className="flex flex-wrap items-center justify-end gap-3">
        <Boton onClick={() => navigate("/h4/cola")} variante="secundario">Cancelar</Boton>
        <Boton onClick={asignar} disabled={!ticket || !opciones.length || enviando} variante="primario">{enviando ? "Asignando…" : "Asignar"}</Boton>
      </div>
    </Modal>
  );
}
