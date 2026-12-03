// pages/vendedor/VendedorPanel.tsx: DASHBOARD DE MI TIENDA del jefe/a de tienda (ruta /vendedor).
// Muestra solo lo de SU tienda (sus productos y las ventas de sus productos) en tarjetas y gráficos,
// y una PREDICCIÓN de cuánto podría ganar según cuántas unidades venda al día.
import { useCallback, useState } from "react";
import { Link } from "wouter";
import PageTitle from "../../components/atoms/PageTitle";
import Photo from "../../components/atoms/Photo";
import { BarrasHorizontales, BarrasVerticales } from "../../components/molecules/Graficos";
import { listarMisProductos, listarVentas } from "../../clients/vendedor";
import type { ProductoResponse, VentaResponse } from "../../clients/types";
import { useDatosRemotos } from "../../hooks/useDatosRemotos";
import { useSesionContext } from "../../hooks/useSesionContext";
import {
  masVendidos,
  predecirGanancia,
  productosPorCategoria,
  promedioDiario,
  resumenVentas,
  valorInventario,
  ventasPorDia,
} from "../../utils/dashboard";
import { formatearPrecio } from "../../utils/formato";
import { stockBajo } from "../../utils/ventas";

interface Datos {
  productos: ProductoResponse[];
  ventas: VentaResponse[];
}

const PROMEDIO = "__promedio__"; // opción "precio promedio del catálogo" en la predicción

const Tarjeta = ({ titulo, valor, detalle }: { titulo: string; valor: string; detalle?: string }) => (
  <div className="panel">
    <p className="text-xs font-bold uppercase text-ciruela">{titulo}</p>
    <p className="text-2xl font-extrabold text-rosa-500">{valor}</p>
    {detalle && <p className="text-xs text-ciruela">{detalle}</p>}
  </div>
);

const VendedorPanel = () => {
  const { sesion } = useSesionContext();
  const cargar = useCallback(async (): Promise<Datos> => {
    const [productos, ventas] = await Promise.all([listarMisProductos(), listarVentas()]);
    return { productos, ventas };
  }, []);
  const { datos, cargando, error } = useDatosRemotos<Datos>(
    cargar,
    { productos: [], ventas: [] },
    "El dashboard necesita el servidor (modo demostración sin backend).",
  );
  const { productos, ventas } = datos;

  // ---- predicción ----
  const [elegido, setElegido] = useState(PROMEDIO);
  const [unidades, setUnidades] = useState(5);
  const producto = productos.find((p) => p.codigo === elegido);
  const precioPromedio = productos.length ? Math.round(productos.reduce((s, p) => s + p.precio, 0) / productos.length) : 0;
  const precio = producto ? producto.precio : precioPromedio;
  const prediccion = predecirGanancia(precio, unidades, producto ? producto.stock : null);

  const resumen = resumenVentas(ventas);
  const bajos = stockBajo(productos);
  const promedio = promedioDiario(ventas);
  const v = (texto: string) => (cargando ? "…" : texto);

  return (
    <div className="mx-auto max-w-6xl">
      <PageTitle subtitulo="Ventas, ganancias y productos de tu tienda, con una predicción de ganancias.">
        {sesion?.tienda ? `Dashboard de ${sesion.tienda}` : "Dashboard de mi tienda"}
      </PageTitle>

      {error && (
        <p role="alert" className="panel mb-4 border-rosa-400 font-semibold text-rosa-500">
          {error}
        </p>
      )}

      {/* indicadores */}
      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Tarjeta titulo="Ingresos pagados" valor={v(formatearPrecio(resumen.ingresos))} detalle={`${resumen.pagados} pedidos pagados`} />
        <Tarjeta titulo="Pedidos" valor={v(String(resumen.pedidos))} detalle={`${resumen.pendientes} pendientes de pago`} />
        <Tarjeta titulo="Ticket promedio" valor={v(formatearPrecio(resumen.ticketPromedio))} detalle={`${resumen.unidadesVendidas} unidades vendidas`} />
        <Tarjeta
          titulo="Catálogo"
          valor={v(`${productos.length} productos`)}
          detalle={`Inventario valorizado en ${formatearPrecio(valorInventario(productos))}`}
        />
      </div>

      {/* gráficos */}
      <div className="mb-5 grid gap-4 lg:grid-cols-3">
        <section className="panel lg:col-span-2">
          <h3 className="mb-3 text-lg font-extrabold">Ingresos de los últimos 7 días</h3>
          <BarrasVerticales datos={ventasPorDia(ventas, 7)} formato={formatearPrecio} titulo="Ingresos de los últimos 7 días" />
        </section>
        <section className="panel">
          <h3 className="mb-3 text-lg font-extrabold">Más vendidos</h3>
          {masVendidos(ventas).length === 0 ? (
            <p className="text-sm">Aún no hay ventas pagadas.</p>
          ) : (
            <BarrasHorizontales datos={masVendidos(ventas)} formato={(n) => `${n} u.`} titulo="Productos más vendidos" />
          )}
        </section>
      </div>

      <div className="mb-5 grid gap-4 lg:grid-cols-3">
        {/* predicción */}
        <section className="panel lg:col-span-2">
          <h3 className="mb-1 text-lg font-extrabold">Predicción de ganancias</h3>
          <p className="mb-4 text-sm text-ciruela">Elige un producto y cuántas unidades crees que venderías al día.</p>

          <div className="mb-4 grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm font-bold">
              Producto
              <select className="entrada font-normal" value={elegido} onChange={(e) => setElegido(e.target.value)}>
                <option value={PROMEDIO}>Precio promedio del catálogo ({formatearPrecio(precioPromedio)})</option>
                {productos.map((p) => (
                  <option key={p.codigo} value={p.codigo}>
                    {p.nombre} ({formatearPrecio(p.precio)})
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-sm font-bold">
              Unidades vendidas por día: {unidades}
              <input
                type="range"
                min={1}
                max={50}
                value={unidades}
                onChange={(e) => setUnidades(Number(e.target.value))}
                aria-label="Unidades vendidas por día"
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <Tarjeta titulo="En un día" valor={formatearPrecio(prediccion.porDia)} />
            <Tarjeta titulo="En una semana" valor={formatearPrecio(prediccion.porSemana)} />
            <Tarjeta titulo="En un mes (30 días)" valor={formatearPrecio(prediccion.porMes)} />
          </div>
          {prediccion.diasDeStock !== null && (
            <p className="mt-3 text-sm">
              Con el stock actual ({producto?.stock} unidades) alcanza para{" "}
              <strong>{prediccion.diasDeStock === 0 ? "menos de un día" : `${prediccion.diasDeStock} días`}</strong> a ese ritmo; la
              predicción se corta cuando se agota.
            </p>
          )}
          {promedio > 0 && (
            <p className="mt-2 text-sm">
              Según las ventas reales, la tienda gana en promedio <strong>{formatearPrecio(promedio)}</strong> al día, lo que
              proyecta unos <strong>{formatearPrecio(promedio * 30)}</strong> en 30 días.
            </p>
          )}
        </section>

        {/* stock bajo y accesos */}
        <section className="panel">
          <h3 className="mb-3 text-lg font-extrabold">Stock bajo</h3>
          {bajos.length === 0 ? (
            <p className="text-sm">Ningún producto está por agotarse.</p>
          ) : (
            <ul className="mb-3 grid gap-2">
              {bajos.map((p) => (
                <li key={p.codigo} className="flex items-center gap-3">
                  <Photo src={p.imagen} alt={p.nombre} className="h-10 w-10 rounded-lg" />
                  <span className="text-sm font-semibold">{p.nombre}</span>
                  <span className="ml-auto rounded-full bg-amber-100 px-3 py-0.5 text-sm font-bold text-amber-800">quedan {p.stock}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 grid gap-2">
            <Link href="/vendedor/productos" className="boton-suave text-center no-underline">
              Agregar o quitar mis productos
            </Link>
            <Link href="/vendedor/ventas" className="boton-suave text-center no-underline">
              Ver mis ventas
            </Link>
          </div>
        </section>
      </div>

      <section className="panel">
        <h3 className="mb-3 text-lg font-extrabold">Productos por categoría</h3>
        <BarrasHorizontales datos={productosPorCategoria(productos)} titulo="Productos por categoría" />
      </section>
    </div>
  );
};

export default VendedorPanel;
