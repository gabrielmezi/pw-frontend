import { useId, useState } from "react";

// Autocompletado de ambientes: al escribir filtra las opciones y muestra un desplegable.
// opciones: [{ id, nombre, ubicacion }] · onCambiar(texto): texto actual del campo
// Teclado: ↑/↓ para moverse, Enter para elegir, Esc para cerrar.
export default function BuscadorAmbiente({ valor = "", ayuda, opciones = [], onCambiar = () => {}, deshabilitado = false }) {
  const idLista = useId();
  const [texto, setTexto] = useState(valor);
  const [abierto, setAbierto] = useState(false);
  const [resaltado, setResaltado] = useState(0);

  const busqueda = texto.trim().toLowerCase();
  const filtradas = opciones
    .filter(
      (a) =>
        !busqueda ||
        a.nombre.toLowerCase().includes(busqueda) ||
        (a.ubicacion ?? "").toLowerCase().includes(busqueda)
    )
    .slice(0, 8);
  const mostrarLista = abierto && !deshabilitado;

  function cambiarTexto(nuevo) {
    setTexto(nuevo);
    setResaltado(0);
    setAbierto(true);
    onCambiar(nuevo);
  }

  function elegir(ambiente) {
    setTexto(ambiente.nombre);
    setAbierto(false);
    onCambiar(ambiente.nombre);
  }

  function alPresionarTecla(e) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setAbierto(true);
      setResaltado((i) => Math.min(i + 1, filtradas.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setResaltado((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && mostrarLista && filtradas[resaltado]) {
      e.preventDefault();
      elegir(filtradas[resaltado]);
    } else if (e.key === "Escape") {
      setAbierto(false);
    }
  }

  return (
    <label className="flex min-w-0 flex-col gap-2 text-[12px] text-muted">
      <span>AMBIENTE</span>
      <span className="relative block">
        <span className="flex min-h-10 items-center rounded-sm border border-primary bg-white focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary">
          <input
            className="min-w-0 flex-1 rounded-sm px-3 py-2 font-mono text-[15px] font-medium text-ink focus-visible:outline-none"
            value={texto}
            placeholder="Escribe para buscar · ej. A-201"
            disabled={deshabilitado}
            role="combobox"
            aria-expanded={mostrarLista}
            aria-controls={idLista}
            aria-autocomplete="list"
            autoComplete="off"
            onChange={(e) => cambiarTexto(e.target.value)}
            onFocus={() => setAbierto(true)}
            // Retraso breve para que el clic en una opción se registre antes de cerrar
            onBlur={() => setTimeout(() => setAbierto(false), 120)}
            onKeyDown={alPresionarTecla}
          />
        </span>
        {mostrarLista && (
          <ul
            id={idLista}
            role="listbox"
            className="absolute left-0 right-0 top-full z-20 mt-1 max-h-64 overflow-y-auto rounded-sm border border-border bg-white py-1 shadow-lg"
          >
            {filtradas.length === 0 ? (
              <li className="px-3 py-2 text-[13px] text-muted">Ningún ambiente coincide.</li>
            ) : (
              filtradas.map((a, i) => (
                <li
                  key={a.id}
                  role="option"
                  aria-selected={i === resaltado}
                  // mousedown en vez de click: ocurre antes del blur del input
                  onMouseDown={(e) => { e.preventDefault(); elegir(a); }}
                  onMouseEnter={() => setResaltado(i)}
                  className={`flex cursor-pointer items-center justify-between gap-3 px-3 py-2 text-[13px] ${i === resaltado ? "bg-primary-soft text-primary" : "text-ink"}`}
                >
                  <span className="font-mono font-medium">{a.nombre}</span>
                  <span className="truncate text-muted">{a.ubicacion ?? ""}</span>
                </li>
              ))
            )}
          </ul>
        )}
      </span>
      <span className="text-[13px] text-muted empty:hidden">{ayuda}</span>
    </label>
  );
}
