// pages/vendedor/VendedorVentas.tsx: dos rutas con la misma página:
//  - /vendedor/ventas (jefe/a de tienda): "Mis ventas", solo las líneas de SUS productos
//  - /admin/pedidos (admin): todos los pedidos de todas las tiendas
// El backend decide qué devolver según el rol del token.
import { useCallback } from "react";
import { useSesionContext } from "../../hooks/useSesionContext";
import PageTitle from "../../components/atoms/PageTitle";
import { listarVentas } from "../../clients/vendedor";
import type { VentaResponse } from "../../clients/types";
import { useDatosRemotos } from "../../hooks/useDatosRemotos";
import { totalPagado } from "../../utils/ventas";
import { formatearFechaHora, formatearPrecio, textoEstado } from "../../utils/formato";

const VendedorVentas = () => {
  const cargar = useCallback(() => listarVentas(), []);
  const { datos: ventas, cargando, error } = useDatosRemotos<VentaResponse[]>(cargar, []);
  const esAdmin = useSesionContext().sesion?.rol === "Admin";

  return (
    <div className="mx-auto max-w-5xl">
      <PageTitle subtitulo={esAdmin ? "Todos los pedidos de todas las tiendas y su estado de pago." : "Los pedidos que incluyen productos de tu tienda."}>
        {esAdmin ? "Pedidos de la plataforma" : "Mis ventas"}
      </PageTitle>

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <div className="panel text-center">
          <p className="text-xs uppercase text-ciruela">Pedidos</p>
          <p className="text-2xl font-extrabold">{ventas.length}</p>
        </div>
        <div className="panel text-center">
          <p className="text-xs uppercase text-ciruela">Pagados</p>
          <p className="text-2xl font-extrabold">{ventas.filter((v) => v.estado === "PAGADO").length}</p>
        </div>
        <div className="panel text-center">
          <p className="text-xs uppercase text-ciruela">Ingresos pagados</p>
          <p className="text-2xl font-extrabold text-rosa-500">{formatearPrecio(totalPagado(ventas))}</p>
        </div>
      </div>

      {cargando && <p className="panel">Cargando ventas…</p>}
      {error && (
        <p role="alert" className="panel border-rosa-400 font-semibold text-rosa-500">
          {error}
        </p>
      )}
      {!cargando && !error && ventas.length === 0 && <p className="panel text-center">Todavía no hay pedidos.</p>}

      {ventas.length > 0 && (
        <div className="panel overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b-2 border-rosa-200 text-xs uppercase text-ciruela">
                <th className="px-3 py-2">Pedido</th>
                <th className="px-3 py-2">Fecha</th>
                <th className="px-3 py-2">Comprador/a</th>
                <th className="px-3 py-2">Productos</th>
                <th className="px-3 py-2">Total</th>
                <th className="px-3 py-2">Estado</th>
              </tr>
            </thead>
            <tbody>
              {ventas.map((v) => (
                <tr key={v.pedidoId} className="border-b border-rosa-100 align-top">
                  <td className="px-3 py-2 font-bold">#{v.pedidoId}</td>
                  <td className="px-3 py-2">{formatearFechaHora(v.fecha)}</td>
                  <td className="px-3 py-2">{v.compradorEmail ?? "—"}</td>
                  <td className="px-3 py-2">
                    {v.lineas.map((l) => (
                      <div key={l.codigoProducto}>
                        {l.cantidad} × {l.nombre}
                      </div>
                    ))}
                  </td>
                  <td className="px-3 py-2 font-bold">{formatearPrecio(v.totalVendedor)}</td>
                  <td className="px-3 py-2">{textoEstado(v.estado)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default VendedorVentas;
