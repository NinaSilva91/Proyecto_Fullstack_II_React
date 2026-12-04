// test/renderConProviders.tsx: dibuja un componente con los mismos Providers que App.tsx
// y con un router en memoria (así puedo elegir la ruta inicial y ver a dónde navega).
import { render, type RenderResult } from "@testing-library/react";
import type { ReactNode } from "react";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { CarritoProvider } from "../contexts/CarritoContext";
import { CatalogoProvider } from "../contexts/CatalogoContext";
import { SesionProvider } from "../contexts/SesionContext";

export const renderConProviders = (
  ui: ReactNode,
  { ruta = "/" }: { ruta?: string } = {},
): RenderResult & { historial: string[] } => {
  const memoria = memoryLocation({ path: ruta, record: true });
  const resultado = render(
    <Router hook={memoria.hook}>
      <SesionProvider>
        <CatalogoProvider>
          <CarritoProvider>{ui}</CarritoProvider>
        </CatalogoProvider>
      </SesionProvider>
    </Router>,
  );
  return Object.assign(resultado, { historial: memoria.history ?? [] });
};

// deja una sesión guardada (como si alguien ya hubiera iniciado sesión)
export const conSesion = (rol: "Admin" | "Vendedor" | "Cliente" = "Cliente") =>
  localStorage.setItem("ssm_sesion", JSON.stringify({ nombre: "Nina", correo: "nina@duoc.cl", rol }));
