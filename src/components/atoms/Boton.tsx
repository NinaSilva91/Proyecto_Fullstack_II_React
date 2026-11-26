// ÁTOMO Boton.tsx: el botón base de la tienda (rosado o suave).
// Es la pieza más chica de la UI: no sabe nada del carrito ni de la sesión, solo se dibuja.
import type { ButtonHTMLAttributes } from "react";

export type VarianteBoton = "principal" | "suave";

interface BotonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: VarianteBoton;
}

const clases: Record<VarianteBoton, string> = {
  principal: "boton",
  suave: "boton-suave",
};

const Boton = ({ variante = "principal", className = "", type = "button", ...resto }: BotonProps) => (
  <button type={type} className={`${clases[variante]} ${className}`.trim()} {...resto} />
);

export default Boton;
