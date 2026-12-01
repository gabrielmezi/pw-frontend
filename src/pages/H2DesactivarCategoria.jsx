import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Boton from "../estilo/Boton";
import Aviso from "../estilo/Aviso";
import Modal from "../estilo/Modal";
import { desactivarCategoria, getCategoria, getTickets } from "../services/api";
import { esActivo } from "../services/utilidades";

export default function H2DesactivarCategoria() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = params.get("id");
  const [categoria, setCategoria] = useState(null);
  const [abiertos, setAbiertos] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(id ? "" : "No se indicó la categoría a desactivar.");

  useEffect(() => {
    if (!id) return;
    let activo = true;
    async function cargar() {
      try {
        const [c, t] = await Promise.all([getCategoria(id), getTickets({ idCategoria: id })]);
        if (!activo) return;
        setCategoria(c);
        setAbiertos(t.filter(esActivo).length);
      } catch (e) {
        if (activo) setError(e.message);
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => { activo = false; };
  }, [id]);

  // DELETE /categorias/:id (el API la marca como inactiva)
  async function desactivar() {
    setEnviando(true);
    setError("");
    try {
      await desactivarCategoria(id);
      navigate("/h2/categorias");
    } catch (e) {
      setError(e.message);
      setEnviando(false);
    }
  }

  return (
    <Modal volverTo="/h2/categorias" titulo={`Desactivar ${categoria ? categoria.nombre : "categoría"}`}>
      {cargando && id && <p className="text-[13px] text-muted">Cargando categoría…</p>}
      {categoria && (
        <Aviso tono="warning">
          {abiertos > 0
            ? `Esta categoría tiene ${abiertos} tickets abiertos. Los tickets en curso continuarán su atención.`
            : "Esta categoría no tiene tickets abiertos."}
        </Aviso>
      )}
      <p className="text-[13px]">Al desactivarla, la comunidad no podrá registrar nuevos tickets en esta categoría.</p>
      {error && <Aviso tono="danger">{error}</Aviso>}
      <div data-acciones className="flex flex-wrap items-center justify-end gap-3">
        <Boton variante="secundario" onClick={() => navigate("/h2/categorias")}>Cancelar</Boton>
        <Boton variante="peligro" onClick={desactivar} disabled={!categoria || enviando}>{enviando ? "Desactivando…" : "Desactivar categoría"}</Boton>
      </div>
    </Modal>
  );
}
