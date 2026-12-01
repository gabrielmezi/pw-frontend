import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Boton from "../estilo/Boton";
import Aviso from "../estilo/Aviso";
import Modal from "../estilo/Modal";
import { useAuth } from "../context/AuthContext";
import { cancelarTicket, getTicket } from "../services/api";
import { codigoTicket, esActivo } from "../services/utilidades";

export default function H3CancelarTicket() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = params.get("id");
  const { usuario } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(id ? "" : "No se indicó el ticket a cancelar.");

  useEffect(() => {
    if (!id) return;
    let activo = true;
    getTicket(id)
      .then((t) => activo && setTicket(t))
      .catch((e) => activo && setError(e.message));
    return () => { activo = false; };
  }, [id]);

  // DELETE /tickets/:id → el API lo pasa a CANCELADO
  async function cancelar() {
    setEnviando(true);
    setError("");
    try {
      await cancelarTicket(id, usuario.id);
      navigate("/h3/mis-tickets");
    } catch (e) {
      setError(e.message);
      setEnviando(false);
    }
  }

  const volver = id ? `/h3/detalle-ticket?id=${id}` : "/h3/mis-tickets";
  const puedeCancelar = ticket && esActivo(ticket);

  return (
    <Modal volverTo={volver} titulo={`Cancelar ${ticket ? codigoTicket(ticket) : "ticket"}`}>
      <p>
        {ticket && !puedeCancelar ? "Este ticket ya no se puede cancelar." : "¿Seguro que desea cancelar ticket?"}
      </p>
      {error && <Aviso tono="danger">{error}</Aviso>}
      <div data-acciones className="flex flex-wrap items-center gap-3">
        <Boton onClick={() => navigate(volver)} variante="secundario">Volver</Boton>
        <Boton onClick={cancelar} disabled={!puedeCancelar || enviando} variante="peligro">{enviando ? "Cancelando…" : "Cancelar ticket"}</Boton>
      </div>
    </Modal>
  );
}
