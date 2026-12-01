import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Boton from "../estilo/Boton";
import Aviso from "../estilo/Aviso";
import Tarjeta from "../estilo/Tarjeta";
import PublicoLayout from "../components/PublicoLayout";

export default function H1Inicio() {
  const navigate = useNavigate();
  const { hash } = useLocation();
  // Guía "Cómo reportar": se abre con el botón o con el menú de la cabecera (#como-reportar)
  const [verGuia, setVerGuia] = useState(false);
  const [pedidoGuia, setPedidoGuia] = useState(0);
  const guiaVisible = verGuia || hash === "#como-reportar";

  // Menú de la cabecera ("Cómo reportar", "Categorías"…): scroll a la sección del hash
  useEffect(() => {
    if (!hash) return;
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
  }, [hash]);

  // Botón "Ver cómo reportar": muestra la guía y la lleva a la vista (sin forzar el login)
  useEffect(() => {
    if (!pedidoGuia) return;
    document.getElementById("como-reportar")?.scrollIntoView({ behavior: "smooth" });
  }, [pedidoGuia]);

  function mostrarGuia() {
    setVerGuia(true);
    setPedidoGuia((n) => n + 1);
  }

  // Oculta la guía y quita el #como-reportar de la URL (si vino desde el menú)
  function ocultarGuia() {
    setVerGuia(false);
    if (hash) navigate({ hash: "" }, { replace: true });
  }

  return (
    <PublicoLayout pagina="">
      <section className="rounded-sm border border-border bg-white grid gap-10 p-8 lg:grid-cols-[1.5fr_1fr]">
        <div className="max-w-xl space-y-6">
          <p className="text-xs text-accent">
            INFRAESTRUCTURA Y SERVICIOS DEL CAMPUS
          </p>
          <h1 className="font-semibold text-4xl leading-tight">
            Reporta una falla del campus y sigue su atención en un solo lugar
          </h1>
          <p className="text-muted">
            Proyectores, aire acondicionado, red, mobiliario, electricidad,
            limpieza y accesos. Registra el ticket con el ambiente y la
            categoría; el supervisor lo prioriza y lo asigna a un técnico el
            mismo día.
          </p>
          <div data-acciones className="flex flex-wrap items-center gap-3">
            <Boton onClick={() => navigate("/h3/nuevo-ticket")} variante="primario">Registrar un ticket</Boton>
            <Boton onClick={mostrarGuia} variante="secundario">Ver cómo reportar</Boton>
          </div>
        </div>
        <div className="bg-[repeating-linear-gradient(45deg,#f4f6f8,#f4f6f8_8px,#eaf0f4_8px,#eaf0f4_16px)] flex min-h-72 items-center justify-center border border-border p-8 text-center font-mono text-[13px] text-muted">
          [ foto: técnico atendiendo un aula ]
        </div>
      </section>
      {guiaVisible && (
        <div id="como-reportar" className="mt-6 scroll-mt-6">
          <Tarjeta titulo="Cómo reportar una falla">
            <ol className="grid gap-4 text-[13px] md:grid-cols-3">
              <li className="space-y-1 border-l-4 border-primary bg-primary-soft px-4 py-3 text-primary">
                <p className="font-medium">1 · Inicia sesión</p>
                <p>Ingresa con tu correo institucional. Si es tu primera vez, crea tu cuenta en «Registrarme».</p>
              </li>
              <li className="space-y-1 border-l-4 border-primary bg-primary-soft px-4 py-3 text-primary">
                <p className="font-medium">2 · Registra el ticket</p>
                <p>Elige la categoría y el ambiente, y describe la falla: qué ocurre, desde cuándo y qué ya probaste.</p>
              </li>
              <li className="space-y-1 border-l-4 border-primary bg-primary-soft px-4 py-3 text-primary">
                <p className="font-medium">3 · Sigue la atención</p>
                <p>En «Mis tickets» ves el estado, el técnico asignado y los comentarios hasta el cierre.</p>
              </li>
            </ol>
            <div data-acciones className="flex flex-wrap items-center gap-3">
              <Boton onClick={() => navigate("/h3/nuevo-ticket")} variante="primario">Registrar un ticket</Boton>
              <Boton onClick={ocultarGuia} variante="terciario">Ocultar guía</Boton>
            </div>
          </Tarjeta>
        </div>
      )}
      <div className="mt-6 grid gap-4 md:grid-cols-4">
        <div id="categorias-servicio" className="h-full rounded-sm border-t-2 border-primary [&>section]:h-full [&>section]:border-t-0 [&>section]:space-y-2 [&>section]:p-4 [&_h2]:text-base [&_p]:text-[13px] [&_p]:text-muted"><Tarjeta titulo="Qué se reporta">
          <p>
            Audiovisuales, climatización, redes, mobiliario, eléctrico, limpieza
            y cerraduras.
          </p>
        </Tarjeta></div>
        <div id="como-se-prioriza" className="h-full rounded-sm border-t-2 border-primary [&>section]:h-full [&>section]:border-t-0 [&>section]:space-y-2 [&>section]:p-4 [&_h2]:text-base [&_p]:text-[13px] [&_p]:text-muted"><Tarjeta titulo="Cómo se prioriza">
          <p>
            Crítica, alta, media y baja según el impacto en clases y en la
            seguridad.
          </p>
        </Tarjeta></div>
        <div id="tiempos-atencion" className="h-full rounded-sm border-t-2 border-primary [&>section]:h-full [&>section]:border-t-0 [&>section]:space-y-2 [&>section]:p-4 [&_h2]:text-base [&_p]:text-[13px] [&_p]:text-muted"><Tarjeta titulo="Tiempo de atención">
          <p>Crítica 2 h · alta 8 h · media 24 h · baja 72 h hábiles.</p>
        </Tarjeta></div>
        <Aviso tono="info">
          <h3 className="text-base font-semibold">Emergencias</h3>
          <p>
            Fugas de agua o riesgo eléctrico: llama al anexo 30111 y registra el
            ticket después.
          </p>
        </Aviso>
      </div>
    </PublicoLayout>
  );
}
