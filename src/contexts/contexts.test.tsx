// @vitest-environment jsdom
// pruebas de los Contexts: el carrito compartido, el catálogo y la sesión
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { productos } from "../data/productos";
import { useCarrito } from "../hooks/useCarrito";
import { useCatalogo } from "../hooks/useCatalogo";
import { useSesionContext } from "../hooks/useSesionContext";
import { CarritoProvider } from "./CarritoContext";
import { CatalogoProvider } from "./CatalogoContext";
import { SesionProvider } from "./SesionContext";

const envoltorio = ({ children }: { children: ReactNode }) => (
  <SesionProvider>
    <CatalogoProvider>
      <CarritoProvider>{children}</CarritoProvider>
    </CatalogoProvider>
  </SesionProvider>
);

const [p1, p2] = productos;

describe("CarritoContext", () => {
  it("agrega, suma unidades, calcula total y persiste en LocalStorage", () => {
    const { result } = renderHook(() => useCarrito(), { wrapper: envoltorio });
    act(() => result.current.agregar(p1, 2));
    act(() => result.current.agregar(p2));
    expect(result.current.unidades).toBe(3);
    expect(result.current.total).toBe(p1.precio * 2 + p2.precio);
    expect(JSON.parse(localStorage.getItem("ssm_carrito")!)).toHaveLength(2);
  });

  it("no deja pasar del stock al cambiar la cantidad", () => {
    const { result } = renderHook(() => useCarrito(), { wrapper: envoltorio });
    act(() => result.current.agregar(p1));
    act(() => result.current.cambiarCantidad(p1.codigo, 999));
    expect(result.current.items[0].cantidad).toBe(p1.stock);
  });

  it("quita y vacía", () => {
    const { result } = renderHook(() => useCarrito(), { wrapper: envoltorio });
    act(() => result.current.agregar(p1));
    act(() => result.current.agregar(p2));
    act(() => result.current.quitar(p1.codigo));
    expect(result.current.items.map((i) => i.codigo)).toEqual([p2.codigo]);
    act(() => result.current.vaciar());
    expect(result.current.unidades).toBe(0);
  });

  it("recupera el carrito guardado al recargar", () => {
    localStorage.setItem("ssm_carrito", JSON.stringify([{ ...p1, cantidad: 4 }]));
    const { result } = renderHook(() => useCarrito(), { wrapper: envoltorio });
    expect(result.current.unidades).toBe(4);
  });
});

describe("CatalogoContext", () => {
  it("sin backend entrega el catálogo local", () => {
    const { result } = renderHook(() => useCatalogo(), { wrapper: envoltorio });
    expect(result.current.modo).toBe("local");
    expect(result.current.productos.length).toBe(productos.length);
    expect(result.current.cargando).toBe(false);
  });
});

describe("SesionContext", () => {
  it("inicia y cierra sesión local", () => {
    const { result } = renderHook(() => useSesionContext(), { wrapper: envoltorio });
    expect(result.current.sesion).toBeNull();
    act(() => result.current.iniciarLocal({ nombre: "Nina", correo: "nina@duoc.cl", rol: "Cliente" }));
    expect(result.current.sesion?.nombre).toBe("Nina");
    act(() => result.current.cerrarSesion());
    expect(result.current.sesion).toBeNull();
  });
});

describe("hooks fuera de su Provider", () => {
  it("avisan con un error claro", () => {
    expect(() => renderHook(() => useCarrito())).toThrow("CarritoProvider");
    expect(() => renderHook(() => useCatalogo())).toThrow("CatalogoProvider");
    expect(() => renderHook(() => useSesionContext())).toThrow("SesionProvider");
  });
});
