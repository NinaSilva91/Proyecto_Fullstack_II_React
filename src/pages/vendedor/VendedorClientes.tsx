// pages/vendedor/VendedorClientes.tsx: "MIS CLIENTES" del jefe/a de tienda (ruta /vendedor/clientes).
// Muestra quién le compró: cuántos pedidos, unidades de SUS productos, total pagado y última compra.
// Como en una tienda real, el jefe/a ve a sus clientes pero NO puede borrar cuentas: eso lo hace la admin.
import { useCallback } from "react";
import PageTitle from "../../components/atoms/PageTitle";
import { listarClientes } from "../../clients/vendedor";
import type { ClienteTiendaResponse } from "../../clients/types";
import { useDatosRemotos } from "../../hooks/useDatosRemotos";
import { formatearFechaHora, formatearPrecio } from "../../utils/formato";

const VendedorClientes = () => {
  const cargar = useCallback(() => listarClientes(), []);
  const { datos: clientes, cargando, error } = useDatosRemotos<ClienteTiendaResponse[]>(
    cargar,
    [],
    "Tus clientes se ven con el servidor de la tienda (modo demostración sin backend).",
  );
  const totalPagado = clientes.reduce((s, c) => s + c.totalPagado, 0);

  return (
    <div className="mx-auto max-w-5xl">
      <PageTitle subtitulo="Las personas que le compraron a tu tienda. Solo la administración puede eliminar cuentas.">
        Mis clientes
      </PageTitle>

      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <div className="panel text-center">
          <p className="text-xs uppercase text-ciruela">Clientes</p>
          <p className="text-2xl font-extrabold">{clientes.length}</p>
        </div>
        <div className="panel text-center">
          <p className="text-xs uppercase text-ciruela">Total pagado por tus clientes</p>
          <p className="text-2xl font-extrabold text-rosa-500">{formatearPrecio(totalPagado)}</p>
        </div>
      </div>

      {error && (
        <p role="alert" className="panel mb-4 border-rosa-400 font-semibold text-rosa-500">
          {error}
        </p>
      )}

      <div className="panel overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase text-ciruela">
            <tr>
              <th className="px-3 py-2">Cliente</th>
              <th className="px-3 py-2">Correo</th>
              <th className="px-3 py-2">Pedidos</th>
              <th className="px-3 py-2">Unidades</th>
              <th className="px-3 py-2">Total pagado</th>
              <th className="px-3 py-2">Última compra</th>
            </tr>
          </thead>
          <tbody>
            {cargando && (
              <tr>
                <td colSpan={6} className="px-3 py-4 text-center">
                  Cargando clientes…
                </td>
              </tr>
            )}
            {!cargando && clientes.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-4 text-center">
                  Todavía nadie le ha comprado a tu tienda.
                </td>
              </tr>
            )}
            {clientes.map((c) => (
              <tr key={c.usuarioId} className="border-t border-rosa-100">
                <td className="px-3 py-2 font-semibold">{c.nombre}</td>
                <td className="px-3 py-2">{c.email ?? "—"}</td>
                <td className="px-3 py-2">
                  {c.pedidos} ({c.pedidosPagados} pagados)
                </td>
                <td className="px-3 py-2">{c.unidades}</td>
                <td className="px-3 py-2 font-bold text-rosa-500">{formatearPrecio(c.totalPagado)}</td>
                <td className="px-3 py-2 text-xs">{formatearFechaHora(c.ultimaCompra)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default VendedorClientes;
