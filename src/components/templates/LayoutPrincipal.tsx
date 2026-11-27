// TEMPLATE LayoutPrincipal.tsx: el esqueleto de todas las páginas.
//  - CON sesión: grilla de 12 columnas; en computador el menú usa 3 (2 en pantallas muy grandes)
//    y el contenido el resto; en celular todo va en una sola columna.
//  - SIN sesión (login y registro): la entrada del teatro. Sin barra lateral, el formulario al
//    centro, las maids asomándose y el telón rosado encima (organismo Telon).
// Ojo: las páginas (children) van SIEMPRE en el mismo lugar del árbol, así al iniciar sesión
// React no vuelve a crear el Login y alcanza a mostrar el mensaje de bienvenida.
import type { ReactNode } from "react";
import { useSesionContext } from "../../hooks/useSesionContext";
import Footer from "../organisms/Footer";
import MaidsEscenario from "../organisms/MaidsEscenario";
import Menu from "../organisms/Menu";
import Telon from "../organisms/Telon";

const LayoutPrincipal = ({ children }: { children: ReactNode }) => {
  const { sesion, error, cargando } = useSesionContext();
  const entrada = !sesion;
  return (
    <div className={entrada ? "relative min-h-screen overflow-x-hidden" : "min-h-screen lg:grid lg:grid-cols-12"}>
      {entrada ? <Telon /> : <Menu />}
      <main
        className={
          entrada
            ? "relative z-10 mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-4 pt-28 pb-16 sm:px-6"
            : "p-4 sm:p-6 lg:col-span-9 lg:p-10 xl:col-span-10"
        }
      >
        {entrada && (
          <p className="mb-6 text-center">
            <span className="marco-nombre inline-block bg-rosa-300 text-2xl font-extrabold text-white sm:text-3xl">
              Secret Sweet Maid
            </span>
          </p>
        )}
        {/* avisos de Cognito (solo aparecen en modo cognito si algo falla o está cargando) */}
        {error && (
          <p role="alert" className="panel mx-auto mb-4 max-w-6xl border-rosa-400 font-semibold text-rosa-500">
            No pudimos iniciar sesión. Ya volvemos: inténtalo de nuevo.
          </p>
        )}
        {cargando && <p className="mx-auto mb-4 max-w-6xl font-semibold">Revisando tu sesión…</p>}
        {children}
        {entrada ? (
          <p className="mt-6 text-center text-xs font-semibold text-ciruela/80">Secret Sweet Maid © 2026 · Instagram @secretsweetmaid</p>
        ) : (
          <Footer />
        )}
      </main>
      {entrada && <MaidsEscenario />}
    </div>
  );
};

export default LayoutPrincipal;
