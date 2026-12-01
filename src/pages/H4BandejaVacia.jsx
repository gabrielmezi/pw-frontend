import Tarjeta from "../estilo/Tarjeta";
import TituloPagina from "../estilo/TituloPagina";
import TecnicoLayout from "../components/TecnicoLayout";

export default function H4BandejaVacia() {
  return (
    <TecnicoLayout pagina="bandeja">
      <TituloPagina titulo="Mi bandeja" descripcion=""></TituloPagina>
      {/* Centrado horizontal y vertical bajo el título */}
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="w-full max-w-xl text-center">
          <Tarjeta titulo="Sin tickets asignados">
            <p>Cuando el supervisor te asigne uno aparecerá aquí.</p>
          </Tarjeta>
        </div>
      </div>
    </TecnicoLayout>
  );
}
