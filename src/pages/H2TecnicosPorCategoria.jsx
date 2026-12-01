import { useEffect, useState } from "react";
import Aviso from "../estilo/Aviso";
import NotaInformativa from "../estilo/NotaInformativa";
import Tabla from "../estilo/Tabla";
import Tarjeta from "../estilo/Tarjeta";
import TituloPagina from "../estilo/TituloPagina";
import SupervisorLayout from "../components/SupervisorLayout";
import { getCategoria, getCategorias, getTickets, getUsuarios } from "../services/api";
import { esActivo, nombreCompleto } from "../services/utilidades";

export default function H2TecnicosPorCategoria() {
  const [categorias, setCategorias] = useState([]);
  const [tecnicos, setTecnicos] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        const [lista, usuarios, t] = await Promise.all([getCategorias(), getUsuarios(), getTickets()]);
        // GET /categorias/:id trae los técnicos habilitados de cada categoría
        const detalle = await Promise.all(lista.map((c) => getCategoria(c.id)));
        if (!activo) return;
        setCategorias(detalle);
        setTecnicos(usuarios.filter((u) => u.rol === "TECNICO"));
        setTickets(t);
      } catch (e) {
        if (activo) setError(e.message);
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => { activo = false; };
  }, []);

  const habilitado = (categoria, idTecnico) => categoria.tecnicos.some((tc) => tc.idUsuario === idTecnico);
  const cargaDe = (idTecnico) => tickets.filter((t) => t.idTecnico === idTecnico && esActivo(t)).length;
  const abiertosDe = (idCategoria) => tickets.filter((t) => t.idCategoria === idCategoria && esActivo(t)).length;
  // Categoría con menos técnicos habilitados (para la nota informativa)
  const menosCubierta = [...categorias].filter((c) => c.activa).sort((a, b) => a.tecnicos.length - b.tecnicos.length)[0];

  const columnas = 3 + categorias.length;

  return (
    <SupervisorLayout pagina="tecnicos">
      <TituloPagina
        titulo="Técnicos por categoría"
        descripcion="Marca las categorías que cada técnico puede atender. La cola solo ofrece técnicos habilitados al asignar."
      ></TituloPagina>
      {error && <div className="mb-4"><Aviso tono="danger">{error}</Aviso></div>}
      <Tabla titulo="Técnicos habilitados por categoría">
        <thead>
          <tr>
            <th scope="col">TÉCNICO</th>
            <th scope="col">ESPECIALIDAD DECLARADA</th>
            <th scope="col">CARGA ACTUAL</th>
            {categorias.map((c) => (
              <th key={c.id} scope="col" className="text-center">{c.nombre.toUpperCase()}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cargando && (
            <tr><td colSpan={columnas} className="text-muted">Cargando técnicos…</td></tr>
          )}
          {!cargando && !error && tecnicos.length === 0 && (
            <tr><td colSpan={columnas} className="text-muted">No hay técnicos registrados.</td></tr>
          )}
          {tecnicos.map((tec) => (
            <tr key={tec.id}>
              <td className="whitespace-nowrap">{nombreCompleto(tec)}</td>
              <td className="text-muted">
                {categorias.filter((c) => habilitado(c, tec.id)).map((c) => c.nombre).join(", ") || "—"}
              </td>
              <td className="whitespace-nowrap font-medium">{cargaDe(tec.id)} {cargaDe(tec.id) === 1 ? "ticket" : "tickets"}</td>
              {categorias.map((c) => (
                <td key={c.id} className="text-center">
                  {habilitado(c, tec.id) ? (
                    <span className="inline-flex h-7 w-10 items-center justify-center rounded-sm bg-primary-soft font-semibold text-primary" aria-label="Habilitado">✓</span>
                  ) : (
                    <span className="text-muted" aria-label="No habilitado">—</span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </Tabla>
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
        {menosCubierta && (
          <NotaInformativa titulo="Cobertura">
            <p>
              {menosCubierta.nombre} tiene {menosCubierta.tecnicos.length} técnico(s) habilitado(s) y{" "}
              {abiertosDe(menosCubierta.id)} tickets abiertos. Considera habilitar uno más.
            </p>
          </NotaInformativa>
        )}
        <Tarjeta>
          <p className="text-[13px] text-muted">
            Carga actual = tickets asignados que siguen en curso: abierto, en cola, asignado o en atención.
          </p>
        </Tarjeta>
      </div>
    </SupervisorLayout>
  );
}
