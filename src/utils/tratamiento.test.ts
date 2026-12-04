import { describe, expect, it } from "vitest";
import { normalizarTratamiento, OPCIONES_TRATAMIENTO, saludoMaid, tituloMaid } from "./tratamiento";

describe("tratamiento de maid café", () => {
  it("saluda con el título y el primer nombre", () => {
    expect(saludoMaid("Carla Pérez", "OJOU")).toBe("Ojou-sama Carla");
    expect(saludoMaid("Diego", "GOSHUJIN")).toBe("Goshujin-sama Diego");
    expect(saludoMaid("Alex", undefined)).toBe("Okyaku-sama Alex");
  });
  it("normaliza valores desconocidos a Okyaku-sama", () => {
    expect(normalizarTratamiento("ojou")).toBe("OJOU");
    expect(normalizarTratamiento(null)).toBe("OKYAKU");
    expect(normalizarTratamiento("otro")).toBe("OKYAKU");
    expect(tituloMaid("GOSHUJIN")).toBe("Goshujin-sama");
    expect(OPCIONES_TRATAMIENTO).toHaveLength(3);
  });
});
