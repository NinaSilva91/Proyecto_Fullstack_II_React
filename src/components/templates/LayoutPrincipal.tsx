// TEMPLATE LayoutPrincipal.tsx: el esqueleto de todas las páginas.
// Grilla de 12 columnas: en computador el menú usa 3 (2 en pantallas muy grandes) y el contenido el resto;
// en celular todo va en una sola columna. Las páginas se dibujan dentro (children).
import type { ReactNode } from "react";
import { useSesionContext } from "../../hooks/useSesionContext";
import Footer from "../organisms/Footer";
import Menu from "../organisms/Menu";

const LayoutPrincipal = ({ children }: { children: ReactNode }) => {
  const { error, cargando } = useSesionContext();
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-12">
      <Menu />
      <main className="p-4 sm:p-6 lg:col-span-9 lg:p-10 xl:col-span-10">
        {/* avisos de Cognito (solo aparecen en modo cognito si algo falla o está cargando) */}
        {error && (
          <p role="alert" className="panel mx-auto mb-4 max-w-6xl border-rosa-400 font-semibold text-rosa-500">
            No pudimos iniciar sesión. Ya volvemos: inténtalo de nuevo.
          </p>
        )}
        {cargando && <p className="mx-auto mb-4 max-w-6xl font-semibold">Revisando tu sesión…</p>}
        {children}
        <Footer />
      </main>
    </div>
  );
};

export default LayoutPrincipal;
