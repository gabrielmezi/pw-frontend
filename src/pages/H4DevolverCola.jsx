import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Boton from "../estilo/Boton";
import Aviso from "../estilo/Aviso";
import Modal from "../estilo/Modal";
import { useAuth } from "../context/AuthContext";
import { actualizarTicket } from "../services/api";

export default function H4DevolverCola() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { usuario } = useAuth();
  // Acepta ?id=5 (un ticket) o ?ids=1,2,3 (selección de la cola)
  const ids = (params.get("ids") ?? params.get("id") ?? "").split(",").filter(Boolean);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(ids.length ? "" : "No se indicaron tickets para devolver.");

  // El técnico vuelve a su bandeja; el supervisor, a la cola
  const volver = usuario.rol === "TECNICO" ? "/h4/bandeja-tecnico" : "/h4/cola";

  // PUT /tickets/:id con estado EN_COLA y sin técnico, por cada ticket
  async function devolver() {
    setEnviando(true);
    setError("");
    try {
      await Promise.all(
        ids.map((id) => actualizarTicket(id, { estado: "EN_COLA", idTecnico: null, idUsuario: usuario.id }))
      );
      navigate(volver);
    } catch (e) {
      setError(e.message);
      setEnviando(false);
    }
  }

  const titulo = ids.length === 1 ? "¿Devolver 1 ticket a la cola?" : `¿Devolver ${ids.length} tickets a la cola?`;

  return (
    <Modal volverTo={volver} titulo={titulo}>
      <p>
        Se quitará el técnico asignado y los tickets volverán al estado En cola.
        La bitácora conserva el historial.
      </p>
      {error && <Aviso tono="danger">{error}</Aviso>}
      <div data-acciones className="flex flex-wrap items-center justify-end gap-3">
        <Boton onClick={() => navigate(volver)} variante="secundario">Cancelar</Boton>
        <Boton onClick={devolver} disabled={!ids.length || enviando} variante="peligro">{enviando ? "Devolviendo…" : "Devolver a la cola"}</Boton>
      </div>
    </Modal>
  );
}
