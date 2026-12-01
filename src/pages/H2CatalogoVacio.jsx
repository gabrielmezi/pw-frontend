import { useNavigate } from "react-router-dom";
import Boton from "../estilo/Boton";
import Tarjeta from "../estilo/Tarjeta";
import TituloPagina from "../estilo/TituloPagina";
import SupervisorLayout from "../components/SupervisorLayout";

// Estado vacío del catálogo: mismo patrón que la cola y la bandeja vacías
export default function H2CatalogoVacio() {
  const navigate = useNavigate();
  return (
    <SupervisorLayout pagina="categorias">
      <TituloPagina titulo="Categorías de servicio" descripcion=""></TituloPagina>
      {/* Centrado horizontal y vertical bajo el título */}
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="w-full max-w-xl text-center">
          <Tarjeta>
            <div aria-hidden="true" className="mx-auto size-14 rounded-sm border border-border bg-background" />
            <h2 className="text-xl font-semibold">Aún no hay categorías de servicio</h2>
            <p className="text-muted">
              Crea la primera categoría para que la comunidad pueda registrar tickets. Puedes empezar con
              Audiovisuales y Redes.
            </p>
            <Boton variante="primario" onClick={() => navigate("/h2/editar-categoria")}>Crear primera categoría</Boton>
          </Tarjeta>
        </div>
      </div>
    </SupervisorLayout>
  );
}
