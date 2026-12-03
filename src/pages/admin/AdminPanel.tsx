// pages/admin/AdminPanel.tsx: DASHBOARD GENERAL de la admin (ruta /admin).
// La admin es la dueña de la PLATAFORMA: no vende, mira todas las tiendas juntas.
// Muestra usuarios por tipo, usuarios y productos nuevos, ventas, visitas a la página y una tabla de tiendas.
import { useCallback } from "react";
import { Link } from "wouter";
import PageTitle from "../../components/atoms/PageTitle";
import { BarrasHorizontales, BarrasVerticales } from "../../components/molecules/Graficos";
import { obtenerResumenAdmin } from "../../clients/admin";
import type { ResumenAdminResponse } from "../../clients/types";
import { useDatosRemotos } from "../../hooks/useDatosRemotos";
import { barrasVisitas } from "../../utils/adminVista";
import { formatearPrecio } from "../../utils/formato";

const VACIO: ResumenAdminResponse = {
  clientes: 0, jefesDeTienda: 0, admins: 0, usuariosNuevos7Dias: 0,
  productos: 0, productosNuevos7Dias: 0, unidadesVendidas: 0,
  pedidos: 0, pedidosPagados: 0, ingresos: 0,
  visitasTotales: 0, visitasHoy: 0, visitasUltimos7Dias: [], tiendas: [],
};

const Tarjeta = ({ titulo, valor, detalle }: { titulo: string; valor: string; detalle?: string }) => (
  <div className="panel">
    <p className="text-xs font-bold uppercase text-ciruela">{titulo}</p>
    <p className="text-2xl font-extrabold text-rosa-500">{valor}</p>
    {detalle && <p className="text-xs text-ciruela">{detalle}</p>}
  </div>
);

const ACCESOS = [
  { href: "/admin/usuarios", texto: "Ver usuarios" },
  { href: "/admin/productos", texto: "Productos de todas las tiendas" },
  { href: "/admin/pedidos", texto: "Pedidos" },
  { href: "/admin/mensajes", texto: "Mensajes de contacto" },
];

const AdminPanel = () => {
  const cargar = useCallback(() => obtenerResumenAdmin(), []);
  const { datos: r, cargando, error } = useDatosRemotos<ResumenAdminResponse>(
    cargar,
    VACIO,
    "El dashboard general necesita el servidor (modo demostración sin backend).",
  );
  const v = (texto: string) => (cargando ? "…" : texto);
  const totalUsuarios = r.clientes + r.jefesDeTienda + r.admins;

  return (
    <div className="mx-auto max-w-6xl">
      <PageTitle subtitulo="Toda la plataforma: tiendas, usuarios, ventas y visitas.">Dashboard general</PageTitle>

      {error && (
        <p role="alert" className="panel mb-4 border-rosa-400 font-semibold text-rosa-500">
          {error}
        </p>
      )}

      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Tarjeta titulo="Usuarios" valor={v(String(totalUsuarios))} detalle={`${r.usuariosNuevos7Dias} nuevos en los últimos 7 días`} />
        <Tarjeta titulo="Tiendas" valor={v(String(r.tiendas.length))} detalle={`${r.jefesDeTienda} jefes/as de tienda`} />
        <Tarjeta titulo="Productos" valor={v(String(r.productos))} detalle={`${r.productosNuevos7Dias} agregados en los últimos 7 días`} />
        <Tarjeta titulo="Visitas a la página" valor={v(String(r.visitasTotales))} detalle={`${r.visitasHoy} hoy`} />
        <Tarjeta titulo="Ingresos pagados" valor={v(formatearPrecio(r.ingresos))} detalle={`${r.pedidosPagados} de ${r.pedidos} pedidos pagados`} />
        <Tarjeta titulo="Unidades vendidas" valor={v(String(r.unidadesVendidas))} />
        <Tarjeta titulo="Clientes" valor={v(String(r.clientes))} />
        <Tarjeta titulo="Admins" valor={v(String(r.admins))} />
      </div>

      <div className="mb-5 grid gap-4 lg:grid-cols-3">
        <section className="panel lg:col-span-2">
          <h3 className="mb-3 text-lg font-extrabold">Visitas de los últimos 7 días</h3>
          <BarrasVerticales datos={barrasVisitas(r.visitasUltimos7Dias)} titulo="Visitas de los últimos 7 días" />
        </section>
        <section className="panel">
          <h3 className="mb-3 text-lg font-extrabold">Usuarios por tipo</h3>
          <BarrasHorizontales
            titulo="Usuarios por tipo"
            datos={[
              { etiqueta: "Clientes", valor: r.clientes },
              { etiqueta: "Jefes de tienda", valor: r.jefesDeTienda },
              { etiqueta: "Admins", valor: r.admins },
            ]}
          />
          <div className="mt-5 grid gap-2">
            {ACCESOS.map((a) => (
              <Link key={a.href} href={a.href} className="boton-suave text-center no-underline">
                {a.texto}
              </Link>
            ))}
          </div>
        </section>
      </div>

      <section className="panel overflow-x-auto">
        <h3 className="mb-3 text-lg font-extrabold">Tiendas</h3>
        {r.tiendas.length === 0 ? (
          <p className="text-sm">{cargando ? "Cargando…" : "Todavía no hay tiendas."}</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-ciruela">
              <tr>
                <th className="px-3 py-2">Tienda</th>
                <th className="px-3 py-2">Productos</th>
                <th className="px-3 py-2">Unidades vendidas</th>
                <th className="px-3 py-2">Ingresos</th>
              </tr>
            </thead>
            <tbody>
              {r.tiendas.map((t) => (
                <tr key={t.vendedorId ?? "oficial"} className="border-t border-rosa-100">
                  <td className="px-3 py-2 font-semibold">{t.nombre}</td>
                  <td className="px-3 py-2">{t.productos}</td>
                  <td className="px-3 py-2">{t.unidadesVendidas}</td>
                  <td className="px-3 py-2 font-bold text-rosa-500">{formatearPrecio(t.ingresos)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
};

export default AdminPanel;
