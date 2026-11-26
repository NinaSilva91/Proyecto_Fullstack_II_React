// ÁTOMO Insignia.tsx: el "numerito" blanco (por ejemplo, unidades en el carrito).
import type { ReactNode } from "react";

interface InsigniaProps {
  children: ReactNode;
  etiqueta?: string; // texto para lectores de pantalla
}

const Insignia = ({ children, etiqueta }: InsigniaProps) => (
  <span
    aria-label={etiqueta}
    className="ml-2 inline-block min-w-6 rounded-full bg-white px-2 text-center text-xs font-extrabold text-rosa-500"
  >
    {children}
  </span>
);

export default Insignia;
