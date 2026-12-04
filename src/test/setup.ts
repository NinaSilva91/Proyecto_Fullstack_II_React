// test/setup.ts: se ejecuta antes de cada archivo de pruebas.
// Agrega los "matchers" de jest-dom (toBeInTheDocument, toHaveTextContent...) y limpia el DOM entre pruebas.
import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";

afterEach(async () => {
  if (typeof document === "undefined") return; // pruebas en entorno node (sin DOM)
  const { cleanup } = await import("@testing-library/react");
  cleanup();
  if (typeof localStorage?.clear === "function") localStorage.clear();
});

// jsdom no implementa scrollTo (lo usa el detalle de producto): lo dejo como función vacía
if (typeof window !== "undefined") window.scrollTo = () => {};
