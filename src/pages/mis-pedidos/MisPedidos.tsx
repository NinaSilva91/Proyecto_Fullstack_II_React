// pages/mis-pedidos/MisPedidos.tsx: historial de compras de la persona (ruta /mis-pedidos).
// Muestra cada pedido con su estado (pendiente/pagado), cómo se pagó y un botón para pagar los pendientes.
import { useCallback } from "react";
import { Link } from "wouter";
import api, { type PedidoDetalle } from "../../clients/api";
import PageTitle from "../../components/atoms/PageTitle";
import { useDatosRemotos } from "../../hooks/useDatosRemotos";
import { formatearFechaHora, formatearPrecio, textoEstado, textoMetodo } from "../../utils/formato";

const MisPedidos = () => {
  const cargar = useCallback(() => api.misPedidos(), []);
  const { datos: pedidos, cargando, error } = useDatosRemotos<PedidoDetalle[]>(
    cargar,
    [],
    "Tus pedidos se guardan en el servidor de la tienda (modo demostración sin backend).",
  );

  return (
    <div className="mx-auto max-w-4xl">
      <PageTitle subtitulo="Todas tus compras, de la más nueva a la más antigua.">Mis pedidos</PageTitle>

      {cargando && <p className="panel">Cargando tus pedidos…</p>}
      {error && (
        <p role="alert" className="panel border-rosa-400 font-semibold text-rosa-500">
          {error}
        </p>
      )}
      {!cargando && !error && pedidos.length === 0 && (
        <div className="panel text-center">
          <p className="mb-3">Aún no tienes compras.</p>
          <Link href="/productos" className="boton no-underline">
            Ver la merch
          </Link>
        </div>
      )}

      <ul className="grid gap-4">
        {pedidos.map((p) => (
          <li key={p.id} className="panel">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-extrabold">Pedido #{p.id}</h3>
              <span className={`rounded-full px-3 py-1 text-sm font-bold ${p.estado === "PAGADO" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                {textoEstado(p.estado)}
              </span>
            </div>
            <p className="text-sm text-ciruela">{formatearFechaHora(p.fecha)}</p>
            <ul className="my-3 list-disc pl-5 text-sm">
              {p.lineas.map((l) => (
                <li key={l.codigoProducto}>
                  {l.cantidad} × {l.nombre} — {formatearPrecio(l.precioUnitario * l.cantidad)}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-extrabold">Total: {formatearPrecio(p.total)}</p>
              {p.estado === "PAGADO" ? (
                <p className="text-sm">
                  Pagado con {textoMetodo(p.metodoPago)} {p.referenciaPago ? `(${p.referenciaPago})` : ""}
                </p>
              ) : (
                <Link href={`/checkout/${p.id}`} className="boton no-underline">
                  Pagar ahora
                </Link>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default MisPedidos;
