// utils/tratamiento.ts: cómo saluda la tienda a cada persona, al estilo de un maid café.
//  - OJOU     → "Ojou-sama"     (señorita)
//  - GOSHUJIN → "Goshujin-sama" (amo de la casa)
//  - OKYAKU   → "Okyaku-sama"   (invitado/a de honor: sin género, para quien no quiere definirlo)
// Ej: Carla eligió Ojou-sama → en el menú dice "Ojou-sama Carla" en vez de "Cliente".
export type Tratamiento = "OJOU" | "GOSHUJIN" | "OKYAKU";

export const OPCIONES_TRATAMIENTO: { valor: Tratamiento; etiqueta: string }[] = [
  { valor: "OJOU", etiqueta: "Ojou-sama (señorita)" },
  { valor: "GOSHUJIN", etiqueta: "Goshujin-sama (amo)" },
  { valor: "OKYAKU", etiqueta: "Okyaku-sama (invitado/a de honor, sin pronombre)" },
];

const TITULOS: Record<Tratamiento, string> = {
  OJOU: "Ojou-sama",
  GOSHUJIN: "Goshujin-sama",
  OKYAKU: "Okyaku-sama",
};

// convierte lo que venga del backend o del formulario a un tratamiento válido (por defecto Okyaku-sama)
export const normalizarTratamiento = (valor: string | null | undefined): Tratamiento => {
  const v = (valor ?? "").trim().toUpperCase();
  return v === "OJOU" || v === "GOSHUJIN" ? v : "OKYAKU";
};

export const tituloMaid = (tratamiento: Tratamiento | undefined): string => TITULOS[tratamiento ?? "OKYAKU"];

// "Carla Pérez" + OJOU → "Ojou-sama Carla" (solo el primer nombre, como en el café)
export const saludoMaid = (nombre: string, tratamiento: Tratamiento | undefined): string => {
  const primerNombre = nombre.trim().split(/\s+/)[0] ?? "";
  return `${tituloMaid(tratamiento)} ${primerNombre}`.trim();
};
