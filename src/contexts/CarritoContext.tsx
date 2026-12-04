// contexts/CarritoContext.tsx: el carrito de compras compartido por toda la tienda.
// Guarda los ítems con useState, los persiste en LocalStorage y expone acciones
// (agregar, cambiar cantidad, quitar, vaciar). Las reglas puras siguen en utils/carrito.ts.
// Necesita estar DENTRO de <CatalogoProvider> porque consulta el stock de cada producto.
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Producto } from "../data/productos";
import {
  agregarItem,
  calcularTotal,
  cambiarCantidad as cambiarCantidadItem,
  contarUnidades,
  quitarItem,
  type ItemCarrito,
} from "../utils/carrito";
import { guardarCarrito, leerCarrito } from "../utils/storage";
import { CarritoContext, type UsoCarrito } from "./contextos";
import { useCatalogo } from "../hooks/useCatalogo";

export const CarritoProvider = ({ children }: { children: ReactNode }) => {
  // arranco con lo guardado en el navegador, así no se pierde al recargar
  const [items, setItems] = useState<ItemCarrito[]>(leerCarrito);
  const { productos } = useCatalogo();

  useEffect(() => {
    guardarCarrito(items);
  }, [items]);

  const agregar = useCallback(
    (producto: Producto, cantidad = 1) => setItems((actual) => agregarItem(actual, producto, cantidad)),
    [],
  );

  // para no pasar del stock busco el producto en el catálogo
  const cambiarCantidad = useCallback(
    (codigo: string, cantidad: number) => {
      const stock = productos.find((p) => p.codigo === codigo)?.stock ?? 1;
      setItems((actual) => cambiarCantidadItem(actual, codigo, cantidad, stock));
    },
    [productos],
  );

  const quitar = useCallback((codigo: string) => setItems((actual) => quitarItem(actual, codigo)), []);
  const vaciar = useCallback(() => setItems([]), []);

  const valor = useMemo<UsoCarrito>(
    () => ({
      items,
      unidades: contarUnidades(items),
      total: calcularTotal(items),
      agregar,
      cambiarCantidad,
      quitar,
      vaciar,
    }),
    [items, agregar, cambiarCantidad, quitar, vaciar],
  );

  return <CarritoContext.Provider value={valor}>{children}</CarritoContext.Provider>;
};
