import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Boton from "../estilo/Boton";
import Selector from "../estilo/Selector";
import AreaTexto from "../estilo/AreaTexto";
import Aviso from "../estilo/Aviso";
import Modal from "../estilo/Modal";
import { useAuth } from "../context/AuthContext";
import { actualizarTicket, crearComentario, getTicket, getUsuarios } from "../services/api";
import { PREFIJO_NOTA_INTERNA, codigoTicket, leerCampo } from "../services/utilidades";

const TITULO_TECNICO = "TÉCNICO";
const TITULO_MOTIVO = "MOTIVO DE ASIGNACIÓN";

// Asignación en lote: llega desde la cola con ?ids=1,2,3
export default function H4AsignacionLote() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { usuario } = useAuth();
  const contenedor = useRef(null);
  const ids = (params.get("ids") ?? "").split(",").filter(Boolean);
  const [tickets, setTickets] = useState([]);
  const [tecnicos, setTecnicos] = useState([]);
  const [cargando, setCargando] = useState(ids.length > 0);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(ids.length ? "" : "No se indicaron tickets. Selecciónalos en la cola.");
  const clave = ids.join(",");

  useEffect(() => {
    if (!clave) return;
    let activo = true;
    async function cargar() {
      try {
        const [lista, usuarios] = await Promise.all([
          Promise.all(clave.split(",").map((id) => getTicket(id))),
          getUsuarios(),
        ]);
        if (!activo) return;
        setTickets(lista);
        setTecnicos(usuarios.filter((u) => u.rol === "TECNICO" && u.activo));
      } catch (e) {
        if (activo) setError(e.message);
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => { activo = false; };
  }, [clave]);

  // PUT /tickets/:id por cada ticket; el motivo queda como nota interna
  async function asignar() {
    const idTecnico = Number(leerCampo(contenedor.current, TITULO_TECNICO));
    const motivo = leerCampo(contenedor.current, TITULO_MOTIVO);
    if (!idTecnico) {
      setError("Elige un técnico.");
      return;
    }
    setEnviando(true);
    setError("");
    try {
      await Promise.all(
        tickets.map(async (t) => {
          await actualizarTicket(t.id, { idTecnico, estado: "ASIGNADO", idUsuario: usuario.id });
          if (motivo) {
            await crearComentario(t.id, { idUsuario: usuario.id, texto: `${PREFIJO_NOTA_INTERNA}${motivo}` });
          }
        })
      );
      navigate("/h4/cola");
    } catch (e) {
      setError(e.message);
      setEnviando(false);
    }
  }

  const titulo = ids.length === 1 ? "Asignar 1 ticket seleccionado" : `Asignar ${ids.length} tickets seleccionados`;

  return (
    <Modal volverTo="/h4/cola" titulo={titulo}>
      <p>{tickets.map(codigoTicket).join(" · ") || (error ? "" : "Cargando tickets…")}</p>
      <div ref={contenedor} className="space-y-5">
        <Selector titulo={TITULO_TECNICO}>
          {cargando ? (
            <option value="">Cargando…</option>
          ) : tecnicos.length === 0 ? (
            <option value="">{error ? "No se pudieron cargar los técnicos" : "No hay técnicos activos"}</option>
          ) : (
            tecnicos.map((u) => (
              <option key={u.id} value={u.id}>{u.nombre}</option>
            ))
          )}
        </Selector>
        <AreaTexto
          titulo={TITULO_MOTIVO}
          valor=""
          placeholder="Motivo de la asignación (opcional)."
          ayuda=""
        />
      </div>
      {error && <Aviso tono="danger">{error}</Aviso>}
      <div data-acciones className="flex flex-wrap items-center justify-end gap-3">
        <Boton onClick={() => navigate("/h4/cola")} variante="secundario">Cancelar</Boton>
        <Boton onClick={asignar} disabled={!tickets.length || !tecnicos.length || enviando} variante="primario">{enviando ? "Asignando…" : "Asignar tickets"}</Boton>
      </div>
    </Modal>
  );
}
