import { useEffect, useState } from "react";
import Aviso from "../estilo/Aviso";
import Boton from "../estilo/Boton";
import NotaInformativa from "../estilo/NotaInformativa";
import Tabla from "../estilo/Tabla";
import TituloPagina from "../estilo/TituloPagina";
import SupervisorLayout from "../components/SupervisorLayout";
import { actualizarCategoriasUsuario, getCategoria, getCategorias, getTickets, getUsuarios } from "../services/api";
import { esActivo, nombreCompleto } from "../services/utilidades";

export default function H2TecnicosPorCategoria() {
  const [categorias, setCategorias] = useState([]);
  const [tecnicos, setTecnicos] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  // Cambios de la matriz sin guardar: { "idTecnico-idCategoria": true/false }
  const [cambios, setCambios] = useState({});
  // Aviso de los botones de la cabecera { tono, texto }
  const [aviso, setAviso] = useState(null);
  const [guardando, setGuardando] = useState(false);
  // Al cambiar se vuelve a leer la matriz del API (después de guardar)
  const [recarga, setRecarga] = useState(0);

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
  }, [recarga]);

  // Estado guardado en el API (UsuarioCategoria) y estado mostrado (con los cambios locales)
  const habilitadoApi = (categoria, idTecnico) => categoria.tecnicos.some((tc) => tc.idUsuario === idTecnico);
  const habilitado = (categoria, idTecnico) => cambios[`${idTecnico}-${categoria.id}`] ?? habilitadoApi(categoria, idTecnico);
  function alternar(categoria, idTecnico) {
    const clave = `${idTecnico}-${categoria.id}`;
    const nuevo = !habilitado(categoria, idTecnico);
    setAviso(null);
    setCambios((c) => {
      const siguiente = { ...c };
      // Si vuelve al valor del API deja de ser un cambio pendiente
      if (nuevo === habilitadoApi(categoria, idTecnico)) delete siguiente[clave];
      else siguiente[clave] = nuevo;
      return siguiente;
    });
  }
  const pendientes = Object.keys(cambios).length;

  // PUT /usuarios/:id/categorias por cada técnico con cambios. El endpoint reemplaza la
  // lista completa, así que se envían TODAS las categorías marcadas de ese técnico.
  async function guardarMatriz() {
    const idsTecnicos = [...new Set(Object.keys(cambios).map((clave) => Number(clave.split("-")[0])))];
    setGuardando(true);
    setAviso(null);
    const resultados = await Promise.allSettled(
      idsTecnicos.map((idTecnico) =>
        actualizarCategoriasUsuario(
          idTecnico,
          categorias.filter((c) => habilitado(c, idTecnico)).map((c) => c.id)
        )
      )
    );
    const fallidos = idsTecnicos.filter((_, i) => resultados[i].status === "rejected");
    // Los cambios de los técnicos guardados dejan de estar pendientes; los fallidos se conservan
    setCambios((c) =>
      Object.fromEntries(Object.entries(c).filter(([clave]) => fallidos.includes(Number(clave.split("-")[0]))))
    );
    if (fallidos.length === 0) {
      setAviso({ tono: "success", texto: `Matriz guardada: ${idsTecnicos.length} técnico(s) actualizado(s).` });
    } else {
      const nombres = tecnicos.filter((t) => fallidos.includes(t.id)).map(nombreCompleto).join(", ");
      const motivo = resultados.find((r) => r.status === "rejected").reason.message;
      setAviso({ tono: "danger", texto: `No se pudo guardar la matriz de ${nombres}: ${motivo}` });
    }
    setGuardando(false);
    setRecarga((r) => r + 1);
  }
  function invitarTecnico() {
    setAviso({
      tono: "info",
      texto: `Las invitaciones por correo no están disponibles en esta versión. Comparte con el técnico el enlace de registro: ${window.location.origin}${import.meta.env.BASE_URL}h1/invitacion`,
    });
  }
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
      >
        <Boton variante="secundario" onClick={invitarTecnico}>Invitar técnico</Boton>
        <Boton variante="primario" disabled={pendientes === 0 || guardando} onClick={guardarMatriz}>
          {guardando ? "Guardando…" : pendientes ? `Guardar matriz (${pendientes})` : "Guardar matriz"}
        </Boton>
      </TituloPagina>
      {aviso && (
        <div className="mb-4 space-y-2">
          <Aviso tono={aviso.tono}>{aviso.texto}</Aviso>
          {pendientes > 0 && aviso.tono === "danger" && (
            <Boton variante="terciario" onClick={() => { setCambios({}); setAviso(null); }}>Descartar cambios</Boton>
          )}
        </div>
      )}
      {error && <div className="mb-4"><Aviso tono="danger">{error}</Aviso></div>}
      <Tabla titulo="Técnicos habilitados por categoría">
        <thead>
          <tr>
            <th scope="col">TÉCNICO</th>
            <th scope="col">ESPECIALIDAD DECLARADA</th>
            <th scope="col">CARGA ACTUAL</th>
            {categorias.map((c) => (
              <th key={c.id} scope="col" className="border-l border-border text-center">{c.nombre.toUpperCase()}</th>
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
                // Celda habilitada: fondo azul suave; la casilla marca/desmarca (cambio pendiente)
                <td
                  key={c.id}
                  className={`border-l border-border text-center ${habilitado(c, tec.id) ? "bg-primary-soft" : ""} ${`${tec.id}-${c.id}` in cambios ? "outline-2 -outline-offset-2 outline-warning" : ""}`}
                >
                  <input
                    type="checkbox"
                    className="h-4 w-4 cursor-pointer accent-primary"
                    aria-label={`${nombreCompleto(tec)} · ${c.nombre}`}
                    checked={habilitado(c, tec.id)}
                    onChange={() => alternar(c, tec.id)}
                  />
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
        <p className="rounded-sm border border-border bg-white px-4 py-4 text-[13px] text-muted">
          Carga actual = tickets asignados que siguen en curso: abierto, en cola, asignado o en atención.
        </p>
      </div>
    </SupervisorLayout>
  );
}
