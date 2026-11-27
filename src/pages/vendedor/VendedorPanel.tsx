// pages/vendedor/VendedorPanel.tsx: PANEL DEL VENDEDOR (ruta /vendedor).
// Resumen de un vistazo: cuántos productos publica, stock bajo, ventas e ingresos, y accesos rápidos.
import { useCallback } from "react";
import { Link } from "wouter";
import PageTitle from "../../components/atoms/PageTitle";
import Photo from "../../components/atoms/Photo";
import { listarMisProductos, listarVentas } from "../../clients/vendedor";
import type { ProductoResponse, VentaResponse } from "../../clients/types";
import { useDatosRemotos } from "../../hooks/useDatosRemotos";
import { useSesionContext } from "../../hooks/useSesionContext";
import { formatearPrecio } from "../../utils/formato";
import { stockBajo, totalPagado } from "../../utils/ventas";

interface Resumen {
  productos: ProductoResponse[];
  ventas: VentaResponse[];
}

const VendedorPanel = () => {
  const { sesion } = useSesionContext();
  const cargar = useCallback(async (): Promise<Resumen> => {
    const [productos, ventas] = await Promise.all([listarMisProductos(), listarVentas()]);
    return { productos, ventas };
  }, []);
  const { datos, cargando, error } = useDatosRemotos<Resumen>(
    cargar,
    { productos: [], ventas: [] },
    "El panel de vendedor necesita el servidor de la tienda (modo demostración sin backend).",
  );
  const bajos = stockBajo(datos.productos);
  const unidades = datos.productos.reduce((suma, p) => suma + p.stock, 0);

  const tarjetas = [
    { titulo: "Productos publicados", valor: String(datos.productos.length) },
    { titulo: "Unidades en stock", valor: String(unidades) },
    { titulo: "Ventas", valor: String(datos.ventas.length) },
    { titulo: "Ingresos pagados", valor: formatearPrecio(totalPagado(datos.ventas)) },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <PageTitle subtitulo="Tu tiendita dentro de Secret Sweet Maid.">Hola, {sesion?.nombre} 👋</PageTitle>

      {error && (
        <p role="alert" className="panel mb-4 border-rosa-400 font-semibold text-rosa-500">
          {error}
        </p>
      )}

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tarjetas.map((t) => (
          <div key={t.titulo} className="panel text-center">
            <p className="text-xs uppercase text-ciruela">{t.titulo}</p>
            <p className="text-2xl font-extrabold text-rosa-500">{cargando ? "…" : t.valor}</p>
          </div>
        ))}
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <Link href="/vendedor/productos" className="panel block text-center no-underline transition hover:scale-[1.02]">
          <p className="text-3xl">➕</p>
          <p className="font-extrabold">Publicar producto</p>
          <p className="text-sm text-ciruela">Con foto, precio y stock</p>
        </Link>
        <Link href="/vendedor/productos" className="panel block text-center no-underline transition hover:scale-[1.02]">
          <p className="text-3xl">🛍️</p>
          <p className="font-extrabold">Mis productos</p>
          <p className="text-sm text-ciruela">Editar o eliminar</p>
        </Link>
        <Link href="/vendedor/ventas" className="panel block text-center no-underline transition hover:scale-[1.02]">
          <p className="text-3xl">💰</p>
          <p className="font-extrabold">Mis ventas</p>
          <p className="text-sm text-ciruela">Pedidos y pagos</p>
        </Link>
      </div>

      <div className="panel">
        <h3 className="mb-3 text-lg font-extrabold">⚠️ Stock bajo</h3>
        {bajos.length === 0 ? (
          <p className="text-sm">Todo en orden: ningún producto está por agotarse.</p>
        ) : (
          <ul className="grid gap-2">
            {bajos.map((p) => (
              <li key={p.codigo} className="flex items-center gap-3">
                <Photo src={p.imagen} alt={p.nombre} className="h-10 w-10 rounded-lg" />
                <span className="font-semibold">{p.nombre}</span>
                <span className="ml-auto rounded-full bg-amber-100 px-3 py-0.5 text-sm font-bold text-amber-800">
                  quedan {p.stock}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default VendedorPanel;
